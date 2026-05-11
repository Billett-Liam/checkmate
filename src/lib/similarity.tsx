import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export interface SimilarityMatch {
  text: string;
  likely_source: string;
  similarity_type: "exact" | "paraphrased" | "common_knowledge";
  confidence: number;
}

export interface SimilarityResult {
  similarity_percentage: number;
  unique_percentage: number;
  matches: SimilarityMatch[];
  summary: string;
}

export async function analyzeTextForSimilarity(
  text: string,
): Promise<SimilarityResult> {
  const words = text.split(/\s+/);
  const truncated = words.slice(0, 6000).join(" ");

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4000,
    messages: [
      {
        role: "user",
        content: `You are an academic plagiarism detection analyst. Analyse the following academic text and identify passages that appear to be:
1. Directly copied or closely paraphrased from known academic sources, textbooks, or published works
2. Taken from well-known online sources or Wikipedia
3. Common boilerplate academic phrases that appear across many papers

IMPORTANT RULES:
- Only flag passages where you have reasonable confidence they originate from an external source
- Do NOT flag general academic knowledge or common facts
- Do NOT flag properly cited quotations (text followed by a citation)
- Focus on uncited passages that match known published content
- Be conservative — only flag when reasonably confident

For each flagged passage provide:
- The exact text from the document
- The likely source (be specific where possible, e.g. "Wikipedia article on governance", "Common academic boilerplate", "Likely from a sport governance textbook")
- Type: "exact" (direct copy), "paraphrased" (reworded but same content), or "common_knowledge" (generic academic phrases)
- Confidence: 0-100

Return ONLY a valid JSON object, no markdown, no explanation:
{
  "similarity_percentage": 15,
  "unique_percentage": 85,
  "summary": "2-3 sentence summary of findings",
  "matches": [
    {
      "text": "exact passage from document",
      "likely_source": "Wikipedia - Stakeholder theory article",
      "similarity_type": "paraphrased",
      "confidence": 75
    }
  ]
}

Rules:
- similarity_percentage should reflect the proportion of the document that appears non-original
- matches array should contain maximum 20 most suspicious passages
- If no suspicious passages found, return empty matches array and low similarity_percentage

Document to analyse:
${truncated}`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");

  const raw = content.text.trim();
  console.log("Similarity response preview:", raw.slice(0, 200));

  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON found in similarity response");

  const parsed = JSON.parse(match[0]);

  return {
    similarity_percentage: parsed.similarity_percentage ?? 0,
    unique_percentage: parsed.unique_percentage ?? 100,
    summary: parsed.summary ?? "",
    matches: parsed.matches ?? [],
  };
}
