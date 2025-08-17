import { FastifyReply, FastifyRequest } from "fastify";
import { verifyAccessToken } from "../lib/auth";

export async function ensureAuth(req: FastifyRequest, reply: FastifyReply) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    return reply.status(401).send({ message: "Token ausente" });
  }
  try {
    const payload = verifyAccessToken(auth.slice(7));
    (req as any).userId = String(payload.sub);
  } catch {
    return reply.status(401).send({ message: "Token inválido" });
  }
}
