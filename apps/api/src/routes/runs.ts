import type { FastifyInstance } from "fastify";
import { createRunRequestSchema, updateRunRequestSchema } from "@three-buckets/shared";
import { createRunsRepo } from "../db/runs-repo";
import type { Db } from "../db/sqlite";

export function registerRunsRoutes(app: FastifyInstance, db: Db) {
  const repo = createRunsRepo(db);

  app.post("/api/runs", async (req, reply) => {
    const parsed = createRunRequestSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: { code: "INVALID_INPUT", message: "Invalid request", details: parsed.error.flatten() } });
    const run = repo.create({
      name: parsed.data.name,
      schemaVersion: parsed.data.schemaVersion,
      scenario: parsed.data.scenario,
      ...(parsed.data.result !== undefined ? { result: parsed.data.result } : {}),
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {})
    });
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
    const patch: { name?: string; scenario?: unknown; result?: unknown; notes?: string } = {};
    if (parsed.data.name !== undefined) patch.name = parsed.data.name;
    if (parsed.data.scenario !== undefined) patch.scenario = parsed.data.scenario;
    if (parsed.data.result !== undefined) patch.result = parsed.data.result;
    if (parsed.data.notes !== undefined) patch.notes = parsed.data.notes;
    const run = repo.update(id, patch);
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
