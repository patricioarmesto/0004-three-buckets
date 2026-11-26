import Fastify from "fastify";
import { openDb } from "./db/sqlite";
import { registerMarketDataRoutes } from "./routes/market-data";
import { registerPlanRoutes } from "./routes/plan-next-year";
import { registerRunsRoutes } from "./routes/runs";
import { registerSimulateRoutes } from "./routes/simulate";

export interface ServerOptions {
  databasePath: string;
}

export async function buildServer(opts: ServerOptions) {
  const app = Fastify({ logger: false });
  const db = openDb(opts.databasePath);
  app.decorate("db", db);

  app.get("/api/health", async () => ({ ok: true }));
  registerMarketDataRoutes(app);
  registerSimulateRoutes(app);
  registerPlanRoutes(app);
  registerRunsRoutes(app, db);

  app.setErrorHandler((err, _req, reply) => {
    const anyErr = err as any;
    const status = anyErr.statusCode ?? 500;
    reply.status(status).send({
      error: {
        code: anyErr.code ?? "INTERNAL_ERROR",
        message: status === 500 ? "Internal server error" : err.message,
        details: anyErr.details
      }
    });
  });

  return app;
}

export const apiReady = true;
