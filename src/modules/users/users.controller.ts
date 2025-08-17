import { FastifyInstance } from "fastify";
import { prisma } from "../../lib/prisma";
import z from "zod";
import { ensureAuth } from "../../middlewares/ensureAuth";

const updateUserSchema = z.object({
  name: z.string().min(1).optional()
  // se quiser, depois adicionamos "photo" no schema e no modelo
});

export async function usersRoutes(app: FastifyInstance) {
  // Listar todos os usuários
  app.get("/users", async () => {
    return prisma.user.findMany({
      select: { id: true, name: true, email: true, createdAt: true }
    });
  });

  // Buscar usuário por id
  app.get("/users/:id", async (req, reply) => {
    const id = String((req.params as any).id);
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, createdAt: true }
    });
    if (!user) return reply.status(404).send({ message: "Usuário não encontrado" });
    return user;
  });

  // Atualizar o próprio perfil (*)
  app.patch("/users/me", { preHandler: [ensureAuth] }, async (req, reply) => {
    const userId = (req as any).userId as string;
    const data = updateUserSchema.parse(req.body);

    const updated = await prisma.user.update({
      where: { id: userId },
      data
    });

    return reply.send({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      createdAt: updated.createdAt
    });
  });

  // Deletar a própria conta (*)
  app.delete("/users/me", { preHandler: [ensureAuth] }, async (req, reply) => {
    const userId = (req as any).userId as string;
    await prisma.user.delete({ where: { id: userId } });
    return reply.status(204).send();
  });
}
