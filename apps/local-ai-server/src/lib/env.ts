function parseNumber(input: string | undefined, fallback: number) {
  if (!input) {
    return fallback
  }

  const parsed = Number.parseInt(input, 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

export const env = {
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL?.trim() || 'http://127.0.0.1:11434',
  ollamaModel: process.env.OLLAMA_MODEL?.trim() || '',
  requestTimeoutMs: parseNumber(process.env.REQUEST_TIMEOUT_MS, 60000)
}
