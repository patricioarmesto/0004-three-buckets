import type { SimulateRequest } from "@three-buckets/shared";
import { formatMoneyAR } from "@three-buckets/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ConfigFields } from "@/components/ConfigFields";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildSimulateRequest, getEffectiveConfig } from "@/state/scenario-request";
import { useScenarioDraft } from "@/state/scenario-draft";

export function ParametersPage({ onRun }: { onRun: (req: SimulateRequest) => void }) {
  const { draft, setDraft, updateRunOverrides, resetRunOverrides } = useScenarioDraft();
  const effective = getEffectiveConfig(draft);
  const modifiedKeys = new Set(Object.keys(draft.runOverrides) as Array<keyof typeof effective>);

  return (
    <section className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <Card>
        <CardHeader>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Paso 2</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Parámetros</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">Definí la corrida sobre la configuración base. Los overrides solo aplican a esta corrida.</p>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-3 max-w-3xl"
            onSubmit={(e) => {
              e.preventDefault();
              onRun(buildSimulateRequest(draft));
            }}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="grid gap-1">
                <Label htmlFor="preset">Preset</Label>
                <select
                  id="preset"
                  aria-label="Preset"
                  className="h-10 rounded-md border border-border bg-card px-3 text-sm text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  value={draft.preset}
                  onChange={(e) => setDraft((d) => ({ ...d, preset: e.target.value as "SPY" | "QQQ" }))}
                >
                  <option value="SPY">SPY</option>
                  <option value="QQQ">QQQ</option>
                </select>
              </div>
              <div className="grid gap-1">
                <Label htmlFor="anio-inicio">Año inicio</Label>
                <Input id="anio-inicio" aria-label="Año inicio" type="number" value={draft.anioInicio} onChange={(e) => setDraft((d) => ({ ...d, anioInicio: Number(e.target.value) }))} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="anio-fin">Año fin</Label>
                <Input id="anio-fin" aria-label="Año fin" type="number" value={draft.anioFin} onChange={(e) => setDraft((d) => ({ ...d, anioFin: Number(e.target.value) }))} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <h3 className="font-medium">Overrides de esta corrida</h3>
              <Button type="button" variant="outline" onClick={resetRunOverrides}>Restablecer overrides</Button>
            </div>
            <ConfigFields
              values={effective}
              onChange={updateRunOverrides}
              idPrefix="params"
              modifiedKeys={modifiedKeys}
            />

            <Button type="submit">Ejecutar simulación</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><h3 className="font-medium">Esta corrida usará</h3></CardHeader>
        <CardContent className="text-sm text-muted-foreground grid gap-1">
          <div>Preset: <span className="text-foreground">{draft.preset}</span></div>
          <div>Rango: <span className="text-foreground">{draft.anioInicio}–{draft.anioFin}</span></div>
          <div>Capital inicial: <span className="text-foreground font-mono">{formatMoneyAR(effective.capitalInicial)}</span></div>
          <div>Retiro mensual: <span className="text-foreground font-mono">{formatMoneyAR(effective.retiroMensualObjetivo)}</span></div>
          <div>Overrides activos: <span className="text-foreground">{modifiedKeys.size}</span></div>
        </CardContent>
      </Card>
    </section>
  );
}
