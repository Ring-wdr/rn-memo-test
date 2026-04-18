import { type FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { runAll } from '../../../services/ai.service'

const runAllSchema = z.object({
  text: z.string().min(1),
  model: z.string().min(1).optional()
})

const runAllRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post('/', async function (request) {
    const body = runAllSchema.parse(request.body)
    const result = await runAll(body)
    return result.result
  })
}

export default runAllRoute
