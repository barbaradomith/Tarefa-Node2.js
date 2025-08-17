import { prisma } from '../prisma/client'
export class UsersRepo {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } })
  }
  create(data: { name: string; email: string; password: string }) {
    return prisma.user.create({ data })
  }
}
