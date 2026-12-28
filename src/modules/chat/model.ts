export interface GuideResponse {
  answer: string;
}
export interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}
