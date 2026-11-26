import type { FastifyInstance } from "fastify";
import { createRunRequestSchema, updateRunRequestSchema } from "@tree-buckets/shared";
import { createRunsRepo } from "../db/runs-repo";
import type { Db } from "../db/sqlite";

export function registerRunsRoutes(app: FastifyInstance, db: Db) {
  const repo = createRunsRepo(db);

  app.post("/api/runs", async (req, reply) => {
    const parsed = createRunRequestSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: { code: "INVALID_INPUT", message: "Invalid request", details: parsed.error.flatten() } });
    const run = repo.create(parsed.data);
    return reply.status(201).send(run);
  });

  app.get("/api/runs", async () => ({ runs: repo.list() }));

  app.get("/api/runs/:id", async (req, reply) => {
    const id = (req.params as { id: string }).id;
    const run = repo.get(id);
    if (!run) return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Run not found" } });
    return run;
  });

  app.put("/api/runs/:id", async (req, reply) => {
    const id = (req.params as { id: string }).id;
    const parsed = updateRunRequestSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: { code: "INVALID_INPUT", message: "Invalid request", details: parsed.error.flatten() } });
    const run = repo.update(id, parsed.data);
    if (!run) return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Run not found" } });
    return run;
  });

  app.delete("/api/runs/:id", async (req, reply) => {
    const id = (req.params as { id: string }).id;
    const ok = repo.delete(id);
    if (!ok) return reply.status(404).send({ error: { code: "NOT_FOUND", message: "Run not found" } });
    return reply.status(204).send();
  });
}
