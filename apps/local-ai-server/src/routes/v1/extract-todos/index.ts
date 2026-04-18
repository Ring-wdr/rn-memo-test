import { type FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { extractTodos } from '../../../services/ai.service'

const todosSchema = z.object({
  text: z.string().min(1),
  model: z.string().min(1).optional()
})

const extractTodosRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post('/', async function (request) {
    const body = todosSchema.parse(request.body)
    const result = await extractTodos(body)
    return result.result
  })
}

export default extractTodosRoute
