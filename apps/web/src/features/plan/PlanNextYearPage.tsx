import { useState } from "react";
import { usePlanNextYear } from "@/api/hooks";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCentsUSD } from "@/lib/format";

const FIELDS: Array<{ key: keyof typeof DEFAULT_FORM; label: string }> = [
  { key: "b1", label: "B1 (centavos)" },
  { key: "b2", label: "B2 (centavos)" },
  { key: "b3", label: "B3 (centavos)" },
  { key: "retiroMensual", label: "Retiro mensual (centavos)" },
  { key: "gastosEsenciales", label: "Gastos esenciales (centavos)" },
  { key: "aniosRestantes", label: "Años restantes" },
  { key: "prevRetRv", label: "Retorno RV previo (%)" }
];

const DEFAULT_FORM = {
  b1: 6000000,
  b2: 21600000,
  b3: 62400000,
  retiroMensual: 400000,
  gastosEsenciales: 250000,
  aniosRestantes: 30,
  prevRetRv: -15
};

export function PlanNextYearPage() {
  const plan = usePlanNextYear();
  const [result, setResult] = useState<any>(null);
  const [form, setForm] = useState(DEFAULT_FORM);

  return (
    <section className="grid gap-4">
      <div>
        <h2 className="text-xl font-semibold">Plan próximo año</h2>
        <p className="text-sm text-muted-foreground">Calculá acciones de rebalanceo y retiro para el próximo año.</p>
      </div>

      <Card>
        <CardHeader><h3 className="font-medium">Inputs</h3></CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              plan.mutate(
                { ...form, prevRetRv: form.prevRetRv / 100, config: {} },
                { onSuccess: setResult }
              );
            }}
            className="grid gap-3 max-w-xl sm:grid-cols-2"
          >
            {FIELDS.map(({ key, label }) => (
              <div key={key} className="grid gap-1">
                <Label htmlFor={key}>{label}</Label>
                <Input
                  id={key}
                  aria-label={key}
                  type="number"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })}
                />
              </div>
            ))}
            <div className="sm:col-span-2">
              <Button type="submit">Calcular plan</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <ErrorBanner error={plan.error} />
      {result ? (
        <Card>
          <CardHeader>
            <h3 className="font-medium">Guyton-Klinger: {result.resultado.gkAccion}</h3>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <p>Retiro: <span className="font-mono">{formatCentsUSD(result.resultado.retiroFinal)}</span> | Tasa: <span className="font-mono">{(result.resultado.tasaRetiro * 100).toFixed(2)}%</span></p>
            <ul className="list-disc pl-5">{result.resultado.acciones.map((a: string) => <li key={a}>{a}</li>)}</ul>
            <p>Total: <span className="font-mono">{formatCentsUSD(result.resultado.total)}</span></p>
          </CardContent>
        </Card>
      ) : null}
    </section>
  );
}
