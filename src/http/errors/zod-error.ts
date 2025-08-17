import { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { AppError } from "./app-error";

export function globalErrorHandler(
  error: FastifyError,
  _req: FastifyRequest,
  reply: FastifyReply
) {
  if (error instanceof ZodError) {
    return reply.status(400).send({ message: "Validation error", errors: error.flatten() });
  }
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({ message: error.message });
  }
  const isProd = process.env.NODE_ENV === "production";
  reply.status(500).send({ message: isProd ? "Internal server error" : error.message });
}