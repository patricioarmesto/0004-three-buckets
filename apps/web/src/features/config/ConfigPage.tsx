import { useState } from "react";
import { usePresets } from "@/api/hooks";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { BASE_CONFIG_FIELDS, ConfigFields, GK_CONFIG_FIELDS } from "@/components/ConfigFields";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { parseSeriesCsv, seriesToCsv } from "@/lib/csv";
import { useScenarioDraft } from "@/state/scenario-draft";
import type { MarketSeries } from "@three-buckets/shared";

type SeriesKey = "customEquity" | "customBonos" | "customInflacion";

const SERIES: Array<{ key: SeriesKey; label: string; initial: string }> = [
  { key: "customEquity", label: "Equity", initial: "year,value\n2000,-0.091\n2001,-0.1189" },
  { key: "customBonos", label: "Bonos", initial: "" },
  { key: "customInflacion", label: "Inflación", initial: "" }
];

function seriesToCsvText(series?: MarketSeries): string {
  if (!series) return "";
  return seriesToCsv(Object.entries(series).map(([year, value]) => ({ year: Number(year), value })));
}

function presetCoverage(years: number[]): string {
  if (!years.length) return "sin años";
  return `${Math.min(...years)}–${Math.max(...years)}`;
}

export function ConfigPage({ onGoToParams }: { onGoToParams?: () => void }) {
  const { draft, updateDefaults, setDraft } = useScenarioDraft();
  const presets = usePresets();
  const [csv, setCsv] = useState<Record<SeriesKey, string>>({
    customEquity: seriesToCsvText(draft.customEquity) || SERIES[0]!.initial,
    customBonos: seriesToCsvText(draft.customBonos),
    customInflacion: seriesToCsvText(draft.customInflacion)
  });
  const [csvError, setCsvError] = useState<string | null>(null);

  const applySeries = (key: SeriesKey, text: string) => {
    try {
      const rows = parseSeriesCsv(text);
      const normalized = seriesToCsv(rows);
      setCsv((prev) => ({ ...prev, [key]: normalized }));
      const series = Object.fromEntries(rows.map((r) => [String(r.year), r.value]));
      setDraft((d) => ({ ...d, [key]: series }));
      setCsvError(null);
    } catch (e: any) {
      setCsvError(e.message);
    }
  };

  const exportSeries = (key: SeriesKey) => {
    try {
      const rows = parseSeriesCsv(csv[key]);
      setCsv((prev) => ({ ...prev, [key]: seriesToCsv(rows) }));
      setCsvError(null);
    } catch (e: any) {
      setCsvError(e.message);
    }
  };

  const clearSeries = (key: SeriesKey) => {
    setCsv((prev) => ({ ...prev, [key]: "" }));
    setDraft((d) => {
      const next = { ...d };
      delete next[key];
      return next;
    });
    setCsvError(null);
  };

  const presetList = presets.data?.presets ?? {};
  const coverage = (name: string) => presetList[name]?.years ?? [];

  return (
    <section className="grid gap-4">
      <div className="max-w-3xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Paso 1</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">Configuración</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">Definí los defaults del modelo y los datos de mercado. Estos valores se usan como base al crear una corrida.</p>
      </div>

      <Card>
        <CardHeader>
          <h3 className="font-medium">Cómo funciona el sistema</h3>
          <p className="text-sm leading-6 text-muted-foreground">
            El simulador modela una estrategia de retiro con 3 buckets y reglas Guyton-Klinger.
          </p>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm text-muted-foreground md:grid-cols-3">
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="font-medium text-foreground">Buckets</p>
            <p className="mt-1 leading-6">
              Bucket 1 es colchón de liquidez para gastos esenciales. Bucket 2 es reserva de retiros. Bucket 3 busca crecimiento de largo plazo.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="font-medium text-foreground">Flujo anual</p>
            <p className="mt-1 leading-6">
              Cada año aplica retornos, calcula el retiro, ajusta por Guyton-Klinger, paga en cascada Bucket 1 → Bucket 2 → Bucket 3 y ejecuta recargas o rebalanceos según reglas.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3">
            <p className="font-medium text-foreground">Parámetros</p>
            <p className="mt-1 leading-6">
              Configurá defaults base, definí overrides por corrida en Parámetros y usá series de mercado por preset o CSV custom.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><h3 className="font-medium">Defaults de simulación</h3></CardHeader>
        <CardContent>
          <ConfigFields values={draft.configDefaults} onChange={updateDefaults} idPrefix="config" fields={BASE_CONFIG_FIELDS} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="font-medium">Guyton-Klinger (GK)</h3>
          <p className="text-sm leading-6 text-muted-foreground">
            Reglas de ajuste del retiro anual según la tasa de retiro actual frente a la tasa inicial.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-background/60 p-3">
              <p className="font-medium text-foreground">Preservación</p>
              <p className="mt-1 leading-6">
                Si la tasa actual supera el umbral de preservación y quedan más años que el mínimo configurado, aplica el recorte GK.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background/60 p-3">
              <p className="font-medium text-foreground">Prosperidad</p>
              <p className="mt-1 leading-6">
                Si la tasa actual cae por debajo del umbral de prosperidad, aplica el aumento GK.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background/60 p-3">
              <p className="font-medium text-foreground">Mínimo de años</p>
              <p className="mt-1 leading-6">
                El recorte por preservación se bloquea cuando los años restantes son iguales o menores al mínimo configurado.
              </p>
            </div>
          </div>
          <ConfigFields values={draft.configDefaults} onChange={updateDefaults} idPrefix="config-gk" fields={GK_CONFIG_FIELDS} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><h3 className="font-medium">Datos de mercado</h3></CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-1 text-sm">
            {presets.data ? (
              <>
                <p className="text-muted-foreground">Cobertura SPY: {presetCoverage(coverage("SPY"))}</p>
                <p className="text-muted-foreground">Cobertura QQQ: {presetCoverage(coverage("QQQ"))}</p>
                <p className="text-muted-foreground">Cobertura Bonos: {presetCoverage(coverage("BONOS"))}</p>
                <p className="text-muted-foreground">Cobertura Inflación: {presetCoverage(coverage("INFLACION"))}</p>
                {coverage("SPY").includes(2026) || coverage("QQQ").includes(2026) ? (
                  <p className="text-muted-foreground">2026 es YTD/parcial en la serie de mercado.</p>
                ) : null}
              </>
            ) : (
              <p className="text-muted-foreground">Cargando presets…</p>
            )}
          </div>

          {SERIES.map(({ key, label }) => (
            <div key={key} className="grid gap-2 border-t border-border pt-3">
              <div>
                <Label htmlFor={`${key}-csv`}>CSV {label}</Label>
                <Textarea
                  id={`${key}-csv`}
                  value={csv[key]}
                  onChange={(e) => setCsv((prev) => ({ ...prev, [key]: e.target.value }))}
                  rows={key === "customEquity" ? 6 : 4}
                  className="font-mono text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={() => applySeries(key, csv[key])}>Aplicar {label.toLowerCase()} custom</Button>
                <Button type="button" variant="outline" onClick={() => exportSeries(key)}>Exportar {label.toLowerCase()}</Button>
                <Button type="button" variant="outline" onClick={() => clearSeries(key)}>Limpiar {label.toLowerCase()} custom</Button>
              </div>
            </div>
          ))}

          {csvError ? <Alert variant="destructive">{csvError}</Alert> : <p className="text-sm text-muted-foreground">CSV listo para validar.</p>}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-4 shadow-panel sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Configuración base lista. El siguiente paso es ajustar parámetros de corrida.</p>
        {onGoToParams ? <Button type="button" onClick={onGoToParams}>Ir a Parámetros</Button> : null}
      </div>
    </section>
  );
}
