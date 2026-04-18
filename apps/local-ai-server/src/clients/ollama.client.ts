import { env } from '../lib/env'

type OllamaTagsResponse = {
  models?: Array<{ name?: string }>
}

let cachedModelsPromise: Promise<string[]> | null = null

function withTimeout(signal: AbortSignal, timeoutMs: number) {
  const controller = new AbortController()
  const abort = () => controller.abort()
  signal.addEventListener('abort', abort)

  const timer = setTimeout(() => controller.abort(), timeoutMs)

  return {
    signal: controller.signal,
    cleanup() {
      clearTimeout(timer)
      signal.removeEventListener('abort', abort)
    }
  }
}

export async function fetchInstalledModels(options?: {
  signal?: AbortSignal
  force?: boolean
}) {
  if (!options?.force && cachedModelsPromise) {
    return cachedModelsPromise
  }

  const request = (async () => {
    const baseSignal = options?.signal ?? new AbortController().signal
    const timeout = withTimeout(baseSignal, env.requestTimeoutMs)

    try {
      const response = await fetch(`${env.ollamaBaseUrl}/api/tags`, {
        method: 'GET',
        headers: {
          Accept: 'application/json'
        },
        signal: timeout.signal
      })

      if (!response.ok) {
        throw new Error('설치된 Ollama 모델 목록을 불러오지 못했습니다.')
      }

      const data = (await response.json()) as OllamaTagsResponse
      return (data.models ?? [])
        .map((model) => model.name?.trim())
        .filter((value): value is string => Boolean(value))
    } finally {
      timeout.cleanup()
    }
  })()

  cachedModelsPromise = request
  return request
}

export async function resolveModel(requestedModel?: string) {
  const explicitModel = requestedModel?.trim() || env.ollamaModel
  if (explicitModel) {
    return explicitModel
  }

  const models = await fetchInstalledModels()
  const firstModel = models[0]
  if (!firstModel) {
    throw new Error('Ollama에 설치된 모델이 없습니다.')
  }

  return firstModel
}

export function resetModelsCache() {
  cachedModelsPromise = null
}
