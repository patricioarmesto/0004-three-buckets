import type { FastifyInstance } from "fastify";
import { BONOS, INFLACION, QQQ, SPY, SimulationError, simular } from "@three-buckets/engine";
import { simulateRequestSchema } from "@three-buckets/shared";

export function registerSimulateRoutes(app: FastifyInstance) {
  app.post("/api/simulate", async (req, reply) => {
    const parsed = simulateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: { code: "INVALID_INPUT", message: "Invalid request", details: parsed.error.flatten() } });
    }
    const input = parsed.data;
    const retornosRv = input.customEquity ? Object.fromEntries(Object.entries(input.customEquity).map(([k, v]) => [Number(k), v])) : input.preset === "QQQ" ? QQQ : SPY;
    const retornosBonos = input.customBonos ? Object.fromEntries(Object.entries(input.customBonos).map(([k, v]) => [Number(k), v])) : BONOS;
    const inflacion = input.customInflacion ? Object.fromEntries(Object.entries(input.customInflacion).map(([k, v]) => [Number(k), v])) : INFLACION;
    try {
      const rows = simular({
        config: input.config as any,
        retornosRv,
        retornosBonos,
        inflacion,
        anioInicio: input.anioInicio,
        anioFin: input.anioFin
      });
      return { rows };
    } catch (e) {
      if (e instanceof SimulationError) {
        return reply.status(400).send({ error: { code: e.code, message: e.message, details: e.details } });
      }
      throw e;
    }
  });
}
