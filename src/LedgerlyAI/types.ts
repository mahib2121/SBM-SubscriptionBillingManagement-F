export interface AiSource {
  label: string;
  endpoint: string;
  href: string;
  status?: number;
}

export interface AiHistoryItem {
  role: "user" | "model";
  content: string;
}

export interface AiChatResponse {
  reply: string;
  sources: AiSource[];
}

export interface AiPublicChatResponse {
  reply: string;
  mode: "direct" | "ai";
}

export type LedgerlyAiMode = "dashboard" | "public";

export interface AiTranscribeResponse {
  text: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: AiSource[];
  timestamp: string;
}

export type VoiceStatus = "idle" | "recording" | "transcribing";
