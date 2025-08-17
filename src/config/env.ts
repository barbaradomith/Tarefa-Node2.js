import 'dotenv/config'
import z from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['dev', 'test', 'production']).default('dev'),
  PORT: z.coerce.number().default(3333),
  JWT_SECRET: z.string().min(10),
  DATABASE_URL: z.string().min(1)
})

const parsed = envSchema.safeParse(process.env)
if (!parsed.success) {
  console.error('variáveis de ambiente inválidas:', parsed.error.format())
  process.exit(1)
}

export const env = parsed.data
