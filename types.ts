
export interface GeminiResponse {
  title: string;
  summary: string;
}

export interface GenerationState {
  isGenerating: boolean;
  imageUrl: string | null;
  error: string | null;
}
