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
  const cutoffPatterns = [
    /\breferences\b[\s\S]*/i,
    /\bbibliography\b[\s\S]*/i,
    /\bworks cited\b[\s\S]*/i,
    /\bappendix\b[\s\S]*/i,
  ];
  let clean = text;
  for (const pattern of cutoffPatterns) {
    const match = clean.search(pattern);
    if (match !== -1) clean = clean.slice(0, match);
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

export async function analyzeTextForAI(text: string): Promise<AnalysisResult> {
  const cleanText = stripNonContentSections(text);

  const allSentences = cleanText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);

  const analyzable = allSentences.filter((s) => !isExcludedSentence(s));
  const excluded = allSentences.length - analyzable.length;
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  console.log(
    `Total: ${allSentences.length}, Analyzable: ${analyzable.length}, Excluded: ${excluded}`,
  );

  // Truncate to ~6000 words to stay within token limits
  const words = cleanText.split(/\s+/);
  const truncated = words.slice(0, 6000).join(" ");

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4000,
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
  console.log("Claude response preview:", raw.slice(0, 300));

  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON object found in response");

  const parsed = JSON.parse(match[0]);

  // Fill in any sentences not flagged by Claude as human
  const flaggedTexts = new Set(
    parsed.sentences.map((s: SentenceResult) => s.text),
  );
  const humanSentences: SentenceResult[] = analyzable
    .filter((s) => !flaggedTexts.has(s))
    .map((s) => ({
      text: s,
      ai_probability: 0,
      classification: "human" as const,
    }));

  const allResults: SentenceResult[] = [...parsed.sentences, ...humanSentences];

  return {
    ai_percentage: parsed.ai_percentage ?? 0,
    possible_ai_percentage: parsed.possible_ai_percentage ?? 0,
    human_percentage: parsed.human_percentage ?? 100,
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
