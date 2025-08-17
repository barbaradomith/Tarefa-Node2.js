import { FastifyInstance } from "fastify";
import { prisma } from "../../lib/prisma";
import bcrypt from "bcryptjs";
import { registerSchema, loginSchema } from "./auth.schemas";
import { signAccessToken } from "../../lib/auth";

export async function authRoutes(app: FastifyInstance) {
  // Registro
  app.post("/auth/register", async (req, reply) => {
    const data = registerSchema.parse(req.body);

    const exists = await prisma.user.findUnique({ where: { email: data.email } });
    if (exists) return reply.status(409).send({ message: "Email já cadastrado" });

    const hash = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
      data: { name: data.name, email: data.email, password: hash },
      select: { id: true, name: true, email: true, createdAt: true }
    });

    return reply.status(201).send(user);
  });

  // Login
  app.post("/auth/login", async (req, reply) => {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return reply.status(401).send({ message: "Credenciais inválidas" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return reply.status(401).send({ message: "Credenciais inválidas" });

    const token = signAccessToken(user.id);
    return reply.send({ access_token: token });
  });
}
