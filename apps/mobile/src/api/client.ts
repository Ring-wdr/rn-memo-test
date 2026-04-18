import type {
  AiActionType,
  AiGeneratedPayload,
  AppSettings,
  ExtractTodosResponse,
  HealthResponse,
  ModelsResponse,
  RunAllResponse,
  SuggestTagsResponse,
  SummarizeResponse,
} from '@local-note-copilot/shared';

let cachedModelsKey = '';
let cachedModelsPromise: Promise<string[]> | null = null;

function normalizeBaseUrl(baseUrl: string) {
  return baseUrl.trim().replace(/\/+$/, '');
}

async function requestJson<T>(
  baseUrl: string,
  path: string,
  options: RequestInit,
  timeoutMs: number,
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${normalizeBaseUrl(baseUrl)}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`요청 실패: ${response.status}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function healthCheck(baseUrl: string, timeoutMs: number) {
  return requestJson<HealthResponse>(baseUrl, '/health', { method: 'GET' }, timeoutMs);
}

export function getModelsPromise(baseUrl: string, timeoutMs: number) {
  const key = `${normalizeBaseUrl(baseUrl)}|${timeoutMs}`;
  if (!cachedModelsPromise || cachedModelsKey !== key) {
    cachedModelsKey = key;
    cachedModelsPromise = requestJson<ModelsResponse>(
      baseUrl,
      '/models',
      { method: 'GET' },
      timeoutMs,
    ).then((response) => response.models);
  }

  return cachedModelsPromise;
}

export function resetModelsPromise() {
  cachedModelsKey = '';
  cachedModelsPromise = null;
}

export async function runAiAction(args: {
  actionType: AiActionType;
  settings: AppSettings;
  text: string;
}): Promise<AiGeneratedPayload> {
  const body = {
    text: args.text,
    model: args.settings.llmModel || undefined,
  };

  if (args.actionType === 'summary') {
    const response = await requestJson<SummarizeResponse>(
      args.settings.llmBaseUrl,
      '/v1/summarize',
      { method: 'POST', body: JSON.stringify({ ...body, maxSentences: 4 }) },
      args.settings.requestTimeoutMs,
    );
    return { summary: response.summary };
  }

  if (args.actionType === 'tags') {
    const response = await requestJson<SuggestTagsResponse>(
      args.settings.llmBaseUrl,
      '/v1/suggest-tags',
      { method: 'POST', body: JSON.stringify({ ...body, maxTags: 5 }) },
      args.settings.requestTimeoutMs,
    );
    return { tags: response.tags };
  }

  if (args.actionType === 'todos') {
    const response = await requestJson<ExtractTodosResponse>(
      args.settings.llmBaseUrl,
      '/v1/extract-todos',
      { method: 'POST', body: JSON.stringify(body) },
      args.settings.requestTimeoutMs,
    );
    return { todos: response.todos };
  }

  const response = await requestJson<RunAllResponse>(
    args.settings.llmBaseUrl,
    '/v1/run-all',
    { method: 'POST', body: JSON.stringify(body) },
    args.settings.requestTimeoutMs,
  );
  return response;
}
