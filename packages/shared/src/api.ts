import type { AiGeneratedPayload, Priority } from "./domain";

export interface HealthResponse {
  ok: boolean;
  model: string;
  mode: "local";
}

export interface ModelsResponse {
  models: string[];
}

export interface SummarizeRequest {
  text: string;
  maxSentences?: number;
}

export interface SummarizeResponse {
  summary: string;
}

export interface SuggestTagsRequest {
  text: string;
  maxTags?: number;
}

export interface SuggestTagsResponse {
  tags: string[];
}

export interface ExtractTodosRequest {
  text: string;
}

export interface ExtractTodosResponse {
  todos: Array<{
    text: string;
    priority: Priority;
  }>;
}

export interface RunAllRequest {
  text: string;
}

export interface RunAllResponse extends Required<AiGeneratedPayload> {}
