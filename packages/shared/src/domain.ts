export type Id = string;

export type AiActionType = "summary" | "tags" | "todos" | "all";

export type Priority = "low" | "medium" | "high";

export interface Note {
  id: Id;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface TodoItem {
  text: string;
  priority: Priority;
}

export interface AiGeneratedPayload {
  summary?: string;
  tags?: string[];
  todos?: TodoItem[];
}

export interface AiResult {
  id: Id;
  noteId: Id;
  actionType: AiActionType;
  payload: AiGeneratedPayload;
  createdAt: string;
}

export type ThemeMode = "light" | "dark" | "system";

export interface AppSettings {
  llmBaseUrl: string;
  llmModel: string;
  requestTimeoutMs: number;
  themeMode: ThemeMode;
}
