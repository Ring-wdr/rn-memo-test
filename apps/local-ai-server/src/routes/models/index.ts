import { type FastifyPluginAsync } from 'fastify'
import type { ModelsResponse } from '@local-note-copilot/shared'
import { fetchInstalledModels, resetModelsCache } from '../../clients/ollama.client'

const modelsRoute: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', async function () {
    resetModelsCache()
    const models = await fetchInstalledModels({ force: true })

    return {
      models
    } satisfies ModelsResponse
  })
}

export default modelsRoute
