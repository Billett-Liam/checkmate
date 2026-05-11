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
}

export async function analyzeTextForAI(text: string): Promise<AnalysisResult> {
  // Split into sentences
  const allSentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);

  // Exclude reference-like sentences
  const referencePhrases = /^\[|\bDOI\b|https?:\/\/|et al\.|pp\.|vol\.|doi:/i;
  const analyzable = allSentences.filter((s) => !referencePhrases.test(s));
  const excluded = allSentences.length - analyzable.length;

  // Batch sentences to avoid token limits
  const batchSize = 20;
  const results: SentenceResult[] = [];

  for (let i = 0; i < analyzable.length; i += batchSize) {
    const batch = analyzable.slice(i, i + batchSize);
    const numbered = batch.map((s, j) => `${j + 1}. ${s}`).join("\n");

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: `You are an AI content detector. Analyze each sentence below and return a JSON array.

For each sentence, determine the probability (0-100) that it was written by AI.

Rules:
- 70-100: AI-generated (overly formal, generic transitions, passive voice clusters, hedging language)
- 30-69: Possibly AI-generated  
- 0-29: Human written (personal tone, specific details, natural flow, informal language)

Return ONLY a JSON array, no other text:
[{"index": 1, "probability": 85}, {"index": 2, "probability": 12}, ...]

Sentences to analyze:
${numbered}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") continue;

    try {
      const parsed = JSON.parse(content.text.trim());
      for (const item of parsed) {
        const sentence = batch[item.index - 1];
        if (!sentence) continue;
        const prob = Math.min(100, Math.max(0, item.probability));
        results.push({
          text: sentence,
          ai_probability: prob,
          classification:
            prob >= 70 ? "ai" : prob >= 30 ? "possible_ai" : "human",
        });
      }
    } catch {
      // If parsing fails, mark batch as human
      for (const sentence of batch) {
        results.push({
          text: sentence,
          ai_probability: 0,
          classification: "human",
        });
      }
    }
  }

  const aiSentences = results.filter((s) => s.classification === "ai").length;
  const possibleSentences = results.filter(
    (s) => s.classification === "possible_ai",
  ).length;
  const total = results.length || 1;

  const wordCount = text.split(/\s+/).filter(Boolean).length;

  return {
    ai_percentage: Math.round((aiSentences / total) * 100),
    possible_ai_percentage: Math.round((possibleSentences / total) * 100),
    human_percentage: Math.round(
      ((total - aiSentences - possibleSentences) / total) * 100,
    ),
    total_words: wordCount,
    analyzed_sentences: results.length,
    total_sentences: allSentences.length,
    excluded_sentences: excluded,
    sentences: results,
  };
}
