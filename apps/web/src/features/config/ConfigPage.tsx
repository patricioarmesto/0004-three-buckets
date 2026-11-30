import { useState } from "react";
import { usePresets } from "@/api/hooks";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { parseSeriesCsv, seriesToCsv, type YearValue } from "@/lib/csv";
import { useScenarioDraft } from "@/state/scenario-draft";

function MoneyField({
  label,
  cents,
  onChange
}: {
  label: string;
  cents: number;
  onChange: (cents: number) => void;
}) {
  return (
    <div className="grid gap-1">
      <Label htmlFor={label}>{label}</Label>
      <Input
        id={label}
        aria-label={label}
        type="number"
        value={Math.round(cents / 100)}
        onChange={(e) => onChange(Math.round(Number(e.target.value || 0) * 100))}
      />
    </div>
  );
}

export function ConfigPage({ onGoToParams }: { onGoToParams?: () => void }) {
  const { draft, updateDefaults, setDraft } = useScenarioDraft();
  const presets = usePresets();
  const [csv, setCsv] = useState("year,value\n2000,-0.091\n2001,-0.1189");
  const [csvError, setCsvError] = useState<string | null>(null);

  const toMarketSeries = (rows: YearValue[]) => Object.fromEntries(rows.map((r) => [String(r.year), r.value]));

  const cfg = draft.configDefaults;
  return (
    <section className="grid gap-4">
      <div>
        <h2 className="text-xl font-semibold">Configuración</h2>
        <p className="text-sm text-muted-foreground">Definí defaults y datos antes de correr la simulación.</p>
      </div>

      <Card>
        <CardHeader><h3 className="font-medium">Defaults de simulación</h3></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <MoneyField label="Capital inicial" cents={cfg.capitalInicial} onChange={(v) => updateDefaults({ capitalInicial: v })} />
          <MoneyField label="Gastos esenciales mensuales" cents={cfg.gastosEsencialesMensuales} onChange={(v) => updateDefaults({ gastosEsencialesMensuales: v })} />
          <MoneyField label="Retiro mensual objetivo" cents={cfg.retiroMensualObjetivo} onChange={(v) => updateDefaults({ retiroMensualObjetivo: v })} />
          <div className="grid gap-1">
            <Label htmlFor="meses-b1">Meses esenciales en B1</Label>
            <Input id="meses-b1" aria-label="Meses esenciales en B1" type="number" value={cfg.pesoB1MesesEsenciales} onChange={(e) => updateDefaults({ pesoB1MesesEsenciales: Number(e.target.value) })} />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="b2-pct">Objetivo B2 (%)</Label>
            <Input id="b2-pct" aria-label="Objetivo B2 (%)" type="number" step="0.01" value={cfg.pesoObjetivoB2Pct * 100} onChange={(e) => updateDefaults({ pesoObjetivoB2Pct: Number(e.target.value) / 100 })} />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="retorno-b1">Retorno B1 (%)</Label>
            <Input id="retorno-b1" aria-label="Retorno B1 (%)" type="number" step="0.01" value={cfg.retornoB1Pct * 100} onChange={(e) => updateDefaults({ retornoB1Pct: Number(e.target.value) / 100 })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><h3 className="font-medium">Datos de mercado</h3></CardHeader>
        <CardContent className="grid gap-3">
          {presets.data ? <p className="text-sm text-muted-foreground">Presets: {Object.keys(presets.data.presets).join(", ")}</p> : <p className="text-sm">Cargando presets…</p>}
          <div className="grid gap-1">
            <Label htmlFor="csv">CSV (year,value)</Label>
            <textarea id="csv" aria-label="CSV" value={csv} onChange={(e) => setCsv(e.target.value)} rows={8} className="w-full rounded-md border border-border bg-card p-2 font-mono text-xs" />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => { try { parseSeriesCsv(csv); setCsvError(null); } catch (e: any) { setCsvError(e.message); } }}>Validar CSV</Button>
            <Button type="button" variant="outline" onClick={() => { try { const rows = parseSeriesCsv(csv); setCsv(seriesToCsv(rows)); setDraft((d) => ({ ...d, customEquity: toMarketSeries(rows) })); setCsvError(null); } catch (e: any) { setCsvError(e.message); } }}>Normalizar y usar como equity custom</Button>
          </div>
          {csvError ? <Alert variant="destructive">{csvError}</Alert> : <p className="text-sm text-muted-foreground">CSV listo para validar.</p>}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Configuración base lista para parametrizar.</p>
        {onGoToParams ? <Button type="button" onClick={onGoToParams}>Ir a Parámetros</Button> : null}
      </div>
    </section>
  );
}
