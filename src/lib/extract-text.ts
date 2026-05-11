import { extractText } from "unpdf";

export async function extractTextFromPDF(url: string): Promise<string> {
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();

  const { text } = await extractText(new Uint8Array(buffer), {
    mergePages: true,
  });
  return text;
}
