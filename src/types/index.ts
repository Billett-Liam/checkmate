export type SubmissionStatus = "pending" | "processing" | "complete" | "error";

export interface Submission {
  id: string;
  user_id: string;
  file_name: string;
  file_url: string;
  status: SubmissionStatus;
  ai_score: number | null;
  similarity_score: number | null;
  created_at: string;
  report_data: ReportData | null;
}

export interface ReportData {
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

export interface SentenceResult {
  text: string;
  ai_probability: number;
  classification: "ai" | "possible_ai" | "human";
}
