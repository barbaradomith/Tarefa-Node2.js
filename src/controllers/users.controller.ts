import { FastifyInstance } from 'fastify'
import z from 'zod'
import { UsersRepo } from '@/infra/db/repositories/users.repo'
import { RegisterUserUseCase } from '@/domain/users/use-cases/register-user'

export async function usersController(app: FastifyInstance) {
  app.post('/users', async (req) => {
    const schema = z.object({
      name: z.string().min(1),
      email: z.string().email(),
      password: z.string().min(6)
    })
    const data = schema.parse(req.body)

    const uc = new RegisterUserUseCase(new UsersRepo())
    const user = await uc.execute(data)
    return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
  })
}
