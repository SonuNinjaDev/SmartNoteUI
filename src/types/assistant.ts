export type AssistantState = "idle" | "listening" | "thinking" | "speaking";

export interface TranscriptMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface SessionSummary {
  id: string;
  title: string;
  updatedAt: string;
}
