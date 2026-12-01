import { useEffect, useState } from "react";
import { formatMoneyAR, parseMoneyAR } from "@three-buckets/shared";
import { usePlanNextYear } from "@/api/hooks";
import { ErrorBanner } from "@/components/ErrorBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatMoneyARS } from "@/lib/format";

const MONEY_FIELDS = ["b1", "b2", "b3", "retiroMensual", "gastosEsenciales"] as const;
type MoneyField = (typeof MONEY_FIELDS)[number];

const FIELDS: Array<{ key: keyof typeof DEFAULT_FORM; label: string; kind: "money" | "number" | "percent" }> = [
  { key: "b1", label: "Bucket 1", kind: "money" },
  { key: "b2", label: "Bucket 2", kind: "money" },
  { key: "b3", label: "Bucket 3", kind: "money" },
  { key: "retiroMensual", label: "Retiro mensual", kind: "money" },
  { key: "gastosEsenciales", label: "Gastos esenciales", kind: "money" },
  { key: "aniosRestantes", label: "Años restantes", kind: "number" },
  { key: "prevRetRv", label: "Retorno RV previo (%)", kind: "percent" }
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

function MoneyFieldInput({
  id,
  label,
  cents,
  onChange
}: {
  id: string;
  label: string;
  cents: number;
  onChange: (next: number) => void;
}) {
  const [text, setText] = useState(() => formatMoneyAR(cents));
  useEffect(() => {
    setText(formatMoneyAR(cents));
  }, [cents]);

  return (
    <div className="grid gap-1">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="text"
        inputMode="decimal"
        value={text}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          setText(e.target.value);
          try {
            onChange(parseMoneyAR(e.target.value));
          } catch {
            // wait for blur/valid input
          }
        }}
        onBlur={() => {
          try {
            const next = parseMoneyAR(text);
            onChange(next);
            setText(formatMoneyAR(next));
          } catch {
            setText(formatMoneyAR(cents));
          }
        }}
      />
    </div>
  );
}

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
            {FIELDS.map(({ key, label, kind }) =>
              kind === "money" ? (
                <MoneyFieldInput
                  key={key}
                  id={key}
                  label={label}
                  cents={form[key as MoneyField]}
                  onChange={(next) => setForm({ ...form, [key]: next })}
                />
              ) : (
                <div key={key} className="grid gap-1">
                  <Label htmlFor={key}>{label}</Label>
                  <Input
                    id={key}
                    type="number"
                    inputMode={kind === "percent" ? "decimal" : "numeric"}
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })}
                  />
                </div>
              )
            )}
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
            <p>Retiro: <span className="font-mono">{formatMoneyARS(result.resultado.retiroFinal)}</span> | Tasa: <span className="font-mono">{(result.resultado.tasaRetiro * 100).toFixed(2)}%</span></p>
            <ul className="list-disc pl-5">{result.resultado.acciones.map((a: string) => <li key={a}>{a}</li>)}</ul>
            <p>Total: <span className="font-mono">{formatMoneyARS(result.resultado.total)}</span></p>
          </CardContent>
        </Card>
      ) : null}
    </section>
  );
}
