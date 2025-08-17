import { AppError } from '@/http/errors/app-error'
import { UsersRepo } from '@/infra/db/repositories/users.repo'
import bcrypt from 'bcryptjs'

type Input = { name: string; email: string; password: string }
export class RegisterUserUseCase {
  constructor(private usersRepo: UsersRepo) { }

  async execute({ name, email, password }: Input) {
    const exists = await this.usersRepo.findByEmail(email)
    if (exists) throw new AppError('Email já cadastrado', 409)

    const hash = await bcrypt.hash(password, 10)
    return this.usersRepo.create({ name, email, password: hash })
  }
}
