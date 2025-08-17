import { FastifyInstance } from "fastify";
import { prisma } from "../../lib/prisma";
import { ensureAuth } from "../../middlewares/ensureAuth";
import { createPostSchema, updatePostSchema } from "./posts.schemas";

export async function postsRoutes(app: FastifyInstance) {
  // Criar Post (*) — usa userId do token
  app.post("/posts", { preHandler: [ensureAuth] }, async (req, reply) => {
    const userId = (req as any).userId as string;
    const data = createPostSchema.parse(req.body);
    const post = await prisma.post.create({
      data: { title: data.title, content: data.content, authorId: userId }
    });
    return reply.status(201).send(post);
  });

  // Listar todos
  app.get("/posts", async () => prisma.post.findMany());

  // Buscar por id
  app.get("/posts/:id", async (req, reply) => {
    const id = Number((req.params as any).id);
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return reply.status(404).send({ message: "Post não encontrado" });
    return post;
  });

  // Atualizar (*) — só o autor
  app.patch("/posts/:id", { preHandler: [ensureAuth] }, async (req, reply) => {
    const id = Number((req.params as any).id);
    const userId = (req as any).userId as string;
    const data = updatePostSchema.parse(req.body);

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return reply.status(404).send({ message: "Post não encontrado" });
    if (post.authorId !== userId) return reply.status(403).send({ message: "Sem permissão" });

    const updated = await prisma.post.update({ where: { id }, data });
    return reply.send(updated);
  });

  // Deletar (*) — só o autor
  app.delete("/posts/:id", { preHandler: [ensureAuth] }, async (req, reply) => {
    const id = Number((req.params as any).id);
    const userId = (req as any).userId as string;

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return reply.status(404).send({ message: "Post não encontrado" });
    if (post.authorId !== userId) return reply.status(403).send({ message: "Sem permissão" });

    await prisma.post.delete({ where: { id } });
    return reply.status(204).send();
  });

  // Filtro: posts por usuário
  app.get("/users/:id/posts", async (req) => {
    const userId = String((req.params as any).id);
    return prisma.post.findMany({ where: { authorId: userId } });
  });
}
