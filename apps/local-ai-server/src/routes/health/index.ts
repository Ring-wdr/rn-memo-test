import { type FastifyPluginAsync } from 'fastify'
import type { HealthResponse } from '@local-note-copilot/shared'
import { resolveModel } from '../../clients/ollama.client'

const healthRoute: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', async function () {
    const model = await resolveModel()

    return {
      ok: true,
      model,
      mode: 'local'
    } satisfies HealthResponse
  })
}

export default healthRoute
