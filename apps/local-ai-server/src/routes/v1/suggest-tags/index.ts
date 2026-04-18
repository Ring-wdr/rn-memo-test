import { type FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { suggestTags } from '../../../services/ai.service'

const tagsSchema = z.object({
  text: z.string().min(1),
  maxTags: z.number().int().min(1).max(10).optional(),
  model: z.string().min(1).optional()
})

const suggestTagsRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post('/', async function (request) {
    const body = tagsSchema.parse(request.body)
    const result = await suggestTags(body)
    return result.result
  })
}

export default suggestTagsRoute
