import { useState } from "react";
import { useDeleteRun, useRuns } from "@/api/hooks";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { ScenarioDraft } from "@/state/scenario-request";
import { createInitialDraft, mergeConfig } from "@/state/scenario-request";

function draftFromRun(run: any): ScenarioDraft {
  const base = createInitialDraft();
  return {
    ...base,
    preset: run.scenario?.preset ?? base.preset,
    anioInicio: run.scenario?.anioInicio ?? base.anioInicio,
    anioFin: run.scenario?.anioFin ?? base.anioFin,
    configDefaults: mergeConfig(base.configDefaults, run.scenario?.config),
    runOverrides: {},
    customEquity: run.scenario?.customEquity,
    customBonos: run.scenario?.customBonos,
    customInflacion: run.scenario?.customInflacion,
    simulationResult: run.result
  };
}

export function SavedRunsPage({ onLoadRun }: { onLoadRun?: (draft: ScenarioDraft) => void } = {}) {
  const runs = useRuns();
  const del = useDeleteRun();
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  return (
    <section className="grid gap-4">
      <div>
        <h2 className="text-xl font-semibold">Corridas guardadas</h2>
        <p className="text-sm text-muted-foreground">Cargá o eliminá corridas persistidas.</p>
      </div>
      <ErrorBanner error={runs.error} />
      <Card>
        <CardHeader><h3 className="font-medium">Historial</h3></CardHeader>
        <CardContent>
          {runs.isLoading ? <p className="text-sm text-muted-foreground">Cargando…</p> : null}
          <ul className="grid gap-2">
            {runs.data?.runs.map((r: any) => (
              <li key={r.id} className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                <div>
                  <div className="font-medium">{r.name}</div>
                  <div className="text-xs text-muted-foreground">{r.updatedAt}</div>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => onLoadRun?.(draftFromRun(r))}>Cargar</Button>
                  <Button type="button" variant="outline" onClick={() => setPendingDelete(r.id)}>Eliminar</Button>
                </div>
              </li>
            ))}
            {!runs.isLoading && !runs.data?.runs?.length ? <li className="text-sm text-muted-foreground">No hay corridas guardadas.</li> : null}
          </ul>
        </CardContent>
      </Card>

      <Dialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar corrida</DialogTitle>
            <DialogDescription>Esta acción no se puede deshacer.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPendingDelete(null)}>Cancelar</Button>
            <Button onClick={() => { if (pendingDelete) del.mutate(pendingDelete); setPendingDelete(null); }}>Confirmar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
