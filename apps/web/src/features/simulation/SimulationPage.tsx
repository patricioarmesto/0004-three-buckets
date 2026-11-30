import { useSimulate } from "@/api/hooks";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatCentsUSD } from "@/lib/format";
import { useScenarioDraft } from "@/state/scenario-draft";
import { SimulationCharts } from "../simulate/SimulationCharts";
import { SimulationTable } from "../simulate/SimulationTable";

export function SimulationPage({ externalSim }: { externalSim?: ReturnType<typeof useSimulate> } = {}) {
  const localSim = useSimulate();
  const sim = externalSim ?? localSim;
  const { draft } = useScenarioDraft();
  const rows = sim.data?.rows ?? [];

  return (
    <section className="grid gap-4">
      <div>
        <h2 className="text-xl font-semibold">Simulación</h2>
        <p className="text-sm text-muted-foreground">Ejecutá la corrida y analizá resultados.</p>
      </div>

      <Card>
        <CardContent className="py-3 text-sm text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
          <span>Preset: <span className="text-foreground">{draft.preset}</span></span>
          <span>Rango: <span className="text-foreground">{draft.anioInicio}–{draft.anioFin}</span></span>
          <span>Estado: <span className="text-foreground">{sim.isPending ? "Ejecutando…" : rows.length ? "Completada" : "Sin ejecutar"}</span></span>
        </CardContent>
      </Card>

      <ErrorBanner error={sim.error} />

      {!rows.length ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Configurá parámetros y ejecutá la simulación para ver KPIs, gráficos y tabla anual.
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card><CardHeader className="pb-1 text-sm text-muted-foreground">Capital final</CardHeader><CardContent className="text-lg font-semibold font-mono">{formatCentsUSD(rows.at(-1)?.total ?? 0)}</CardContent></Card>
            <Card><CardHeader className="pb-1 text-sm text-muted-foreground">Retiro final</CardHeader><CardContent className="text-lg font-semibold font-mono">{formatCentsUSD(rows.at(-1)?.retiroFinal ?? 0)}</CardContent></Card>
            <Card><CardHeader className="pb-1 text-sm text-muted-foreground">Recortes GK</CardHeader><CardContent className="text-lg font-semibold font-mono">{rows.filter((r: any) => r.gkAccion === "Recorte").length}</CardContent></Card>
            <Card><CardHeader className="pb-1 text-sm text-muted-foreground">Aumentos GK</CardHeader><CardContent className="text-lg font-semibold font-mono">{rows.filter((r: any) => r.gkAccion === "Aumento").length}</CardContent></Card>
          </div>
          <SimulationCharts rows={rows} />
          <SimulationTable rows={rows} />
        </>
      )}
    </section>
  );
}
