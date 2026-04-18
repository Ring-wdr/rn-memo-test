import { type FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { summarizeNote } from '../../../services/ai.service'

const summarizeSchema = z.object({
  text: z.string().min(1),
  maxSentences: z.number().int().min(1).max(10).optional(),
  model: z.string().min(1).optional()
})

const summarizeRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post('/', async function (request) {
    const body = summarizeSchema.parse(request.body)
    const result = await summarizeNote(body)
    return result.result
  })
}

export default summarizeRoute
