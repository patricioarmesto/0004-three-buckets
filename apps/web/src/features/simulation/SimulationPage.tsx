import { useState } from "react";
import { useCreateRun, useSimulate } from "@/api/hooks";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatMoneyARS } from "@/lib/format";
import { writeScenarioHash } from "@/lib/share-link";
import { useScenarioDraft } from "@/state/scenario-draft";
import { buildSimulateRequest } from "@/state/scenario-request";
import { SimulationCharts } from "../simulate/SimulationCharts";
import { SimulationTable } from "../simulate/SimulationTable";

function rowsFromResult(result: unknown): any[] {
  if (Array.isArray(result)) return result;
  if (!result || typeof result !== "object") return [];
  const rows = (result as { rows?: unknown }).rows;
  return Array.isArray(rows) ? rows : [];
}

export function SimulationPage({ externalSim }: { externalSim?: ReturnType<typeof useSimulate> } = {}) {
  const localSim = useSimulate();
  const sim = externalSim ?? localSim;
  const createRun = useCreateRun();
  const { draft } = useScenarioDraft();
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState("Corrida");
  const [notice, setNotice] = useState<string | null>(null);

  const rows = sim.data?.rows ?? rowsFromResult(draft.simulationResult);
  const result = sim.data ?? (rows.length ? { rows } : null);

  const onShare = async () => {
    try {
      const hash = writeScenarioHash({ schemaVersion: 1, scenario: buildSimulateRequest(draft) });
      const url = `${window.location.origin}${window.location.pathname}${hash}`;
      await navigator.clipboard?.writeText(url);
      setNotice("Link copiado al portapapeles.");
    } catch (e: any) {
      setNotice(e?.message ?? "No se pudo generar el link.");
    }
  };

  const onSave = () => {
    setNotice(null);
    createRun.mutate(
      { name: saveName || "Corrida", schemaVersion: 1, scenario: buildSimulateRequest(draft), ...(result ? { result } : {}) },
      {
        onSuccess: () => { setSaveOpen(false); setNotice("Corrida guardada."); },
      }
    );
  };

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Paso 3</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Simulación</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">Ejecutá la corrida y analizá KPIs, evolución de buckets y detalle anual.</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onShare}>Compartir</Button>
          <Button type="button" variant="outline" onClick={() => setSaveOpen(true)}>Guardar corrida</Button>
        </div>
      </div>

      <Card>
        <CardContent className="py-3 text-sm text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
          <span>Preset: <span className="text-foreground">{draft.preset}</span></span>
          <span>Rango: <span className="text-foreground">{draft.anioInicio}–{draft.anioFin}</span></span>
          <span>Estado: <span className="text-foreground">{sim.isPending ? "Ejecutando…" : rows.length ? "Completada" : "Sin ejecutar"}</span></span>
        </CardContent>
      </Card>

      <ErrorBanner error={sim.error} />
      <ErrorBanner error={createRun.error} />
      {notice ? <p className="text-sm text-muted-foreground">{notice}</p> : null}

      {!rows.length ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Configurá parámetros y ejecutá la simulación para ver KPIs, gráficos y tabla anual.
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card><CardHeader className="pb-1 text-sm text-muted-foreground">Capital final</CardHeader><CardContent className="text-lg font-semibold font-mono">{formatMoneyARS(rows.at(-1)?.total ?? 0)}</CardContent></Card>
            <Card><CardHeader className="pb-1 text-sm text-muted-foreground">Retiro final</CardHeader><CardContent className="text-lg font-semibold font-mono">{formatMoneyARS(rows.at(-1)?.retiroFinal ?? 0)}</CardContent></Card>
            <Card><CardHeader className="pb-1 text-sm text-muted-foreground">Recortes GK</CardHeader><CardContent className="text-lg font-semibold font-mono">{rows.filter((r: any) => r.gkAccion === "Recorte").length}</CardContent></Card>
            <Card><CardHeader className="pb-1 text-sm text-muted-foreground">Aumentos GK</CardHeader><CardContent className="text-lg font-semibold font-mono">{rows.filter((r: any) => r.gkAccion === "Aumento").length}</CardContent></Card>
          </div>
          <SimulationCharts rows={rows} />
          <SimulationTable rows={rows} />
        </>
      )}

      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Guardar corrida</DialogTitle>
            <DialogDescription>Guardá el escenario y el resultado actual.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="run-name">Nombre de corrida</Label>
            <Input id="run-name" aria-label="Nombre de corrida" value={saveName} onChange={(e) => setSaveName(e.target.value)} />
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setSaveOpen(false)}>Cancelar</Button>
            <Button onClick={onSave} disabled={createRun.isPending}>Confirmar guardado</Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
