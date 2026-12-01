import { useState } from "react";
import { usePresets } from "@/api/hooks";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ConfigFields } from "@/components/ConfigFields";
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
      <div>
        <h2 className="text-xl font-semibold">Configuración</h2>
        <p className="text-sm text-muted-foreground">Definí defaults y datos antes de correr la simulación.</p>
      </div>

      <Card>
        <CardHeader><h3 className="font-medium">Defaults de simulación</h3></CardHeader>
        <CardContent>
          <ConfigFields values={draft.configDefaults} onChange={updateDefaults} idPrefix="config" />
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

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Configuración base lista para parametrizar.</p>
        {onGoToParams ? <Button type="button" onClick={onGoToParams}>Ir a Parámetros</Button> : null}
      </div>
    </section>
  );
}
