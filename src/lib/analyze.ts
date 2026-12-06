import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export interface SentenceResult {
  text: string;
  ai_probability: number;
  classification: "ai" | "possible_ai" | "human";
}

export interface AnalysisResult {
  ai_percentage: number;
  possible_ai_percentage: number;
  human_percentage: number;
  total_words: number;
  analyzed_sentences: number;
  total_sentences: number;
  excluded_sentences: number;
  sentences: SentenceResult[];
  confidence_level: string;
  classification_label: string;
  false_positive_risk: string;
  executive_summary: string;
}

function stripNonContentSections(text: string): string {
  let clean = text;
  // Cut at the LAST mention, and only in the second half: essays also use
  // "references" as an ordinary word.
  for (const word of [
    "references",
    "bibliography",
    "works cited",
    "appendix",
  ]) {
    const at = clean.toLowerCase().lastIndexOf(word);
    if (at > clean.length / 2) clean = clean.slice(0, at);
  }
  return clean;
}

function isExcludedSentence(s: string): boolean {
  return (
    /^[A-Z][a-z]+,\s[A-Z]/.test(s) ||
    /\(\d{4}[a-z]?\)/.test(s) ||
    /https?:\/\//.test(s) ||
    /\bDOI\b|doi:/i.test(s) ||
    /^[•\-–]\s/.test(s) ||
    /^\|/.test(s) ||
    /^(Figure|Table|Appendix)\s/i.test(s) ||
    s.split(" ").length < 5 ||
    /(Routledge|Palgrave|Elsevier|Springer|Wiley|Harvard University Press|Open University Press)/i.test(
      s,
    ) ||
    /et al\.|pp\.|vol\.|ibid\./i.test(s) ||
    /^\[(\d+|[A-Z])\]/.test(s)
  );
}

// One request to Claude. Throws SyntaxError when the reply is not valid JSON.
async function requestReport(truncated: string) {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 8000,
    messages: [
      {
        role: "user",
        content: `You are an advanced academic integrity and AI-writing detection analyst operating at a standard comparable to Turnitin's AI writing detection system.

Analyse the following academic document and estimate the likelihood that sections were generated or substantially assisted by AI systems such as ChatGPT, Claude, Gemini, Copilot, or similar LLMs.

IMPORTANT PRINCIPLE:
Prioritise minimising false positives over maximising detection sensitivity. Only flag AI likelihood where MULTIPLE independent linguistic indicators strongly align. Treat ambiguous cases cautiously.

Perform a deep linguistic and structural analysis using indicators including:
- Perplexity and burstiness patterns
- Sentence structure uniformity
- Predictability of phrasing and transitional phrase repetition
- Semantic redundancy and vocabulary distribution
- Overly balanced paragraph construction and excessively polished coherence
- Generic or formulaic argument development
- Surface-level explanation lacking experiential nuance
- Citation integration quality
- Tone consistency and human irregularities vs machine consistency
- Signs of mixed human + AI editing
- Abrupt stylistic shifts between sections

Account for:
- Non-native English writing patterns
- Academic writing conventions and discipline-specific styles
- Editing/proofreading by humans
- Template-based institutional writing

DO NOT:
- Claim certainty where uncertainty exists
- Treat formal writing alone as evidence of AI
- Penalise concise or grammatically strong writing
- Assume AI usage from structure alone

Return ONLY a valid JSON object with this exact structure, no markdown, no explanation:
{
  "ai_percentage": 25,
  "possible_ai_percentage": 15,
  "human_percentage": 60,
  "confidence_level": "Medium",
  "classification_label": "Human-written with light AI assistance",
  "false_positive_risk": "Low",
  "executive_summary": "Brief 2-3 sentence summary of findings.",
  "sentences": [
    {
      "text": "exact sentence text here",
      "ai_probability": 85,
      "classification": "ai"
    }
  ]
}

Rules for sentences array:
- Only include sentences with ai_probability >= 40
- classification must be exactly "ai" (>=70), "possible_ai" (40-69), or "human" (<40)
- Include maximum 30 most suspicious sentences
- Use exact text from the document

Classification labels must be one of:
- "Fully human-written"
- "Human-written with light AI assistance"
- "Mixed human and AI collaboration"
- "Mostly AI-generated with human editing"
- "Fully AI-generated"

Document to analyse:
${truncated}`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");

  const raw = content.text.trim();
  if (message.stop_reason === "max_tokens") throw new Error("Report cut off");

  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON object found in response");

  return JSON.parse(match[0]);
}

export async function analyzeTextForAI(text: string): Promise<AnalysisResult> {
  const cleanText = stripNonContentSections(text);

  const allSentences = cleanText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);

  const analyzable = allSentences.filter((s) => !isExcludedSentence(s));
  const excluded = allSentences.length - analyzable.length;
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  // Truncate to ~6000 words to stay within token limits
  const words = cleanText.split(/\s+/);
  const truncated = words.slice(0, 6000).join(" ");

  // Claude sometimes leaves a quote from the essay unescaped, which breaks the
  // JSON (about 1 scan in 20). Asking again almost always gives a clean reply.
  // Structured outputs fixed the crash but scored human essays as AI.
  let parsed;
  for (let attempt = 1; ; attempt++) {
    try {
      parsed = await requestReport(truncated);
      break;
    } catch (error) {
      if (!(error instanceof SyntaxError) || attempt >= 2) throw error;
    }
  }
  const percent = (n: unknown) =>
    Math.round(Math.min(100, Math.max(0, Number(n) || 0)));
  const flagged: SentenceResult[] = (
    Array.isArray(parsed.sentences) ? parsed.sentences : []
  )
    .filter((s: SentenceResult) => typeof s?.text === "string")
    .map((s: SentenceResult) => {
      const p = percent(s.ai_probability);
      return {
        text: s.text,
        ai_probability: p,
        classification: p >= 70 ? "ai" : p >= 40 ? "possible_ai" : "human",
      };
    });
  if (!Number.isFinite(Number(parsed.ai_percentage))) {
    throw new Error("Report has no score");
  }

  // Fill in any sentences not flagged by Claude as human
  const flaggedTexts = new Set(flagged.map((s) => s.text));
  const humanSentences: SentenceResult[] = analyzable
    .filter((s) => !flaggedTexts.has(s))
    .map((s) => ({
      text: s,
      ai_probability: 0,
      classification: "human" as const,
    }));

  const allResults: SentenceResult[] = [...flagged, ...humanSentences];

  return {
    ai_percentage: percent(parsed.ai_percentage),
    possible_ai_percentage: percent(parsed.possible_ai_percentage),
    human_percentage: percent(parsed.human_percentage),
    confidence_level: parsed.confidence_level ?? "Medium",
    classification_label: parsed.classification_label ?? "Unknown",
    false_positive_risk: parsed.false_positive_risk ?? "Unknown",
    executive_summary: parsed.executive_summary ?? "",
    total_words: wordCount,
    analyzed_sentences: analyzable.length,
    total_sentences: allSentences.length,
    excluded_sentences: excluded,
    sentences: allResults,
  };
}
