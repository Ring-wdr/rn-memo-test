import { z } from 'zod'
import type {
  ExtractTodosRequest,
  ExtractTodosResponse,
  RunAllRequest,
  RunAllResponse,
  SuggestTagsRequest,
  SuggestTagsResponse,
  SummarizeRequest,
  SummarizeResponse
} from '@local-note-copilot/shared'
import { env } from '../lib/env'
import { resolveModel } from '../clients/ollama.client'

type OllamaModule = typeof import('ai-sdk-ollama')
type AiModule = typeof import('ai')

let cachedOllamaModule: Promise<OllamaModule> | null = null
let cachedAiModule: Promise<AiModule> | null = null
let cachedProvider: ReturnType<OllamaModule['createOllama']> | null = null

const summarySchema = z.object({
  summary: z.string().min(1)
})

const tagsSchema = z.object({
  tags: z.array(z.string().min(1)).min(1).max(8)
})

const todoSchema = z.object({
  todos: z.array(
    z.object({
      text: z.string().min(1),
      priority: z.enum(['low', 'medium', 'high'])
    })
  )
})

const runAllSchema = z.object({
  summary: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1).max(8),
  todos: z.array(
    z.object({
      text: z.string().min(1),
      priority: z.enum(['low', 'medium', 'high'])
    })
  )
})

async function getOllamaProvider() {
  if (!cachedOllamaModule) {
    cachedOllamaModule = import('ai-sdk-ollama')
  }

  const module = await cachedOllamaModule
  if (!cachedProvider) {
    cachedProvider = module.createOllama({ baseURL: env.ollamaBaseUrl })
  }

  return cachedProvider
}

async function getAiModule() {
  if (!cachedAiModule) {
    cachedAiModule = import('ai')
  }

  return cachedAiModule
}

async function generateStructuredObject<T>({
  schema,
  prompt,
  model
}: {
  schema: z.ZodSchema<T>
  prompt: string
  model?: string
}) {
  const [provider, aiModule] = await Promise.all([getOllamaProvider(), getAiModule()])
  const selectedModel = await resolveModel(model)

  const { object } = await aiModule.generateObject({
    model: provider(selectedModel, {
      options: {
        num_ctx: 8192,
        temperature: 0.25
      }
    }),
    schema,
    prompt
  })

  return {
    model: selectedModel,
    object
  }
}

export async function summarizeNote(input: SummarizeRequest & { model?: string }) {
  const { object, model } = await generateStructuredObject({
    schema: summarySchema,
    model: input.model,
    prompt: [
      '너는 메모 정리 보조자다.',
      '입력 언어를 유지하되 군더더기 없는 짧은 요약만 반환한다.',
      `최대 ${input.maxSentences ?? 4}문장으로 정리한다.`,
      'JSON 외의 텍스트는 출력하지 않는다.',
      `메모 원문:\n${input.text}`
    ].join('\n\n')
  })

  return {
    model,
    result: object satisfies SummarizeResponse
  }
}

export async function suggestTags(input: SuggestTagsRequest & { model?: string }) {
  const { object, model } = await generateStructuredObject({
    schema: tagsSchema,
    model: input.model,
    prompt: [
      '너는 메모 분류 보조자다.',
      '메모를 대표하는 짧은 태그만 반환한다.',
      `태그 개수는 1개 이상 ${input.maxTags ?? 5}개 이하로 맞춘다.`,
      '태그는 중복 없이, 한 단어 또는 짧은 구문으로 만든다.',
      `메모 원문:\n${input.text}`
    ].join('\n\n')
  })

  return {
    model,
    result: {
      tags: object.tags.slice(0, input.maxTags ?? 5)
    } satisfies SuggestTagsResponse
  }
}

export async function extractTodos(input: ExtractTodosRequest & { model?: string }) {
  const { object, model } = await generateStructuredObject({
    schema: todoSchema,
    model: input.model,
    prompt: [
      '너는 메모에서 실행 가능한 할 일을 뽑아내는 보조자다.',
      '실행 가능한 항목만 todos 배열에 넣고, 없으면 빈 배열을 반환한다.',
      'text는 행동 동사로 시작하는 짧은 문장으로 만든다.',
      'priority는 high, medium, low 중 하나만 사용한다.',
      `메모 원문:\n${input.text}`
    ].join('\n\n')
  })

  return {
    model,
    result: object satisfies ExtractTodosResponse
  }
}

export async function runAll(input: RunAllRequest & { model?: string }) {
  const { object, model } = await generateStructuredObject({
    schema: runAllSchema,
    model: input.model,
    prompt: [
      '너는 메모 정리 보조자다.',
      '반드시 summary, tags, todos 세 필드를 모두 채운다.',
      'summary는 2~4문장으로 핵심만 정리한다.',
      'tags는 중복 없이 1개 이상 5개 이하로 작성한다.',
      'todos는 실행 가능한 작업만 포함하고, 없으면 빈 배열을 반환한다.',
      'priority는 high, medium, low 중 하나만 사용한다.',
      `메모 원문:\n${input.text}`
    ].join('\n\n')
  })

  return {
    model,
    result: object satisfies RunAllResponse
  }
}
