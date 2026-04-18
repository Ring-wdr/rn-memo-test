import { type FastifyPluginAsync } from 'fastify'

const root: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  fastify.get('/', async function (request, reply) {
    return {
      name: 'local-note-copilot-server',
      ok: true,
      endpoints: [
        'GET /health',
        'GET /models',
        'POST /v1/summarize',
        'POST /v1/suggest-tags',
        'POST /v1/extract-todos',
        'POST /v1/run-all'
      ]
    }
  })
}

export default root
