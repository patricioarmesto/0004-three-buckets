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
    const anyErr = err as { statusCode?: number; code?: string; details?: unknown; message?: string };
    const status = anyErr.statusCode ?? 500;
    reply.status(status).send({
      error: {
        code: anyErr.code ?? "INTERNAL_ERROR",
        message: status === 500 ? "Internal server error" : (anyErr.message ?? "Error"),
        details: anyErr.details
      }
    });
  });

  return app;
}

export const apiReady = true;

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT ?? 3001);
  const databasePath = process.env.DATABASE_PATH ?? "/data/three-buckets.db";
  buildServer({ databasePath }).then((app) => {
    app.listen({ port, host: "0.0.0.0" }).then(() => {
      console.log(`API listening on ${port}`);
    });
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
