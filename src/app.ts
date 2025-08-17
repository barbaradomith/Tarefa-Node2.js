import fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";

import { authRoutes } from "./modules/auth/auth.controller";
import { usersRoutes } from "./modules/users/users.controller";
import { postsRoutes } from "./modules/posts/posts.controller";
import { globalErrorHandler } from "./http/errors/zod-error";

export function buildApp() {
  const app = fastify({ logger: true });

  app.register(cors, { origin: true });
  app.register(helmet);
  app.register(rateLimit, { max: 100, timeWindow: "1 minute" });

  app.get("/health", async () => ({ ok: true }));

  app.register(authRoutes);
  app.register(usersRoutes);
  app.register(postsRoutes);

  app.setErrorHandler(globalErrorHandler);

  return app;
}
