import type { FastifyInstance } from "fastify";
import { SimulationError, planNextYear } from "@three-buckets/engine";
import { planNextYearRequestSchema } from "@three-buckets/shared";

export function registerPlanRoutes(app: FastifyInstance) {
  app.post("/api/plan-next-year", async (req, reply) => {
    const parsed = planNextYearRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: { code: "INVALID_INPUT", message: "Invalid request", details: parsed.error.flatten() } });
    }
    try {
      const result = planNextYear(parsed.data as any);
      return result;
    } catch (e) {
      if (e instanceof SimulationError) {
        return reply.status(400).send({ error: { code: e.code, message: e.message, details: e.details } });
      }
      throw e;
    }
  });
}
