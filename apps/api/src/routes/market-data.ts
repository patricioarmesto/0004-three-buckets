import type { FastifyInstance } from "fastify";
import { BONOS, INFLACION, QQQ, SPY } from "@three-buckets/engine";

export function registerMarketDataRoutes(app: FastifyInstance) {
  app.get("/api/market-data/presets", async () => ({
    presets: {
      SPY: { years: Object.keys(SPY).map(Number), series: SPY },
      QQQ: { years: Object.keys(QQQ).map(Number), series: QQQ },
      BONOS: { years: Object.keys(BONOS).map(Number), series: BONOS },
      INFLACION: { years: Object.keys(INFLACION).map(Number), series: INFLACION }
    }
  }));
}
