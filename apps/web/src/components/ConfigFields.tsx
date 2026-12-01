import { useEffect, useState } from "react";
import type { Config } from "@three-buckets/engine";
import { formatMoneyAR, parseMoneyAR } from "@three-buckets/shared";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FieldKind = "money" | "number" | "percent";

interface FieldSpec {
  key: keyof Config;
  label: string;
  kind: FieldKind;
  step?: string;
  hint?: string;
}

export const BASE_CONFIG_FIELDS: FieldSpec[] = [
  { key: "capitalInicial", label: "Capital inicial", kind: "money", hint: "Monto en pesos" },
  { key: "gastosEsencialesMensuales", label: "Gastos esenciales mensuales", kind: "money", hint: "Monto mensual en pesos" },
  { key: "retiroMensualObjetivo", label: "Retiro mensual objetivo", kind: "money", hint: "Monto mensual en pesos" },
  { key: "pesoB1MesesEsenciales", label: "Meses esenciales en Bucket 1", kind: "number" },
  { key: "umbralVentaForzadaB2Meses", label: "Umbral de venta forzada Bucket 2 (meses)", kind: "number" },
  { key: "pesoObjetivoB2Pct", label: "Objetivo Bucket 2 (%)", kind: "percent", step: "0.01" },
  { key: "pesoObjetivoB3Pct", label: "Objetivo Bucket 3 (%)", kind: "percent", step: "0.01" },
  { key: "bandaRebalanceoB3Pct", label: "Banda de rebalanceo Bucket 3 (%)", kind: "percent", step: "0.01" },
  { key: "retornoB1Pct", label: "Retorno Bucket 1 (%)", kind: "percent", step: "0.01" }
];

export const GK_CONFIG_FIELDS: FieldSpec[] = [
  { key: "gkAniosMinimosPreservacion", label: "GK años mínimos preservación", kind: "number" },
  { key: "gkUmbralPreservacion", label: "GK umbral de preservación (%)", kind: "percent", step: "0.01" },
  { key: "gkUmbralProsperidad", label: "GK umbral de prosperidad (%)", kind: "percent", step: "0.01" },
  { key: "gkRecortePct", label: "GK recorte (%)", kind: "percent", step: "0.01" },
  { key: "gkAumentoPct", label: "GK aumento (%)", kind: "percent", step: "0.01" }
];

export const CONFIG_FIELDS: FieldSpec[] = [...BASE_CONFIG_FIELDS, ...GK_CONFIG_FIELDS];

function toInputValue(kind: FieldKind, value: number): string {
  if (kind === "money") return formatMoneyAR(value);
  if (kind === "percent") return String(Number((value * 100).toFixed(4)));
  return String(value);
}

function fromInputValue(kind: FieldKind, raw: string): number | null {
  if (kind === "money") {
    try {
      return parseMoneyAR(raw);
    } catch {
      return null;
    }
  }
  const n = raw.trim() === "" ? 0 : Number(raw);
  if (!Number.isFinite(n)) return null;
  if (kind === "percent") return n / 100;
  return n;
}

function MoneyConfigInput({
  id,
  value,
  onChange
}: {
  id: string;
  value: number;
  onChange: (next: number) => void;
}) {
  const [text, setText] = useState(() => formatMoneyAR(value));
  useEffect(() => {
    setText(formatMoneyAR(value));
  }, [value]);

  return (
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
          setText(formatMoneyAR(value));
        }
      }}
    />
  );
}

export function ConfigFields({
  values,
  onChange,
  idPrefix,
  modifiedKeys,
  fields = CONFIG_FIELDS
}: {
  values: Config;
  onChange: (patch: Partial<Config>) => void;
  idPrefix: string;
  modifiedKeys?: ReadonlySet<keyof Config>;
  fields?: FieldSpec[];
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fields.map((field) => {
        const id = `${idPrefix}-${field.key}`;
        const modified = modifiedKeys?.has(field.key) ?? false;
        return (
          <div key={field.key} className="grid gap-1">
            <Label htmlFor={id} className={cn(modified && "text-accent")}>
              {field.label}
              {modified ? <span className="ml-2 text-xs font-normal">Modificado</span> : null}
            </Label>
            {field.kind === "money" ? (
              <MoneyConfigInput
                id={id}
                value={values[field.key]}
                onChange={(next) => onChange({ [field.key]: next } as Partial<Config>)}
              />
            ) : (
              <Input
                id={id}
                type="number"
                inputMode={field.kind === "percent" ? "decimal" : "numeric"}
                step={field.step ?? (field.kind === "number" ? "1" : undefined)}
                value={toInputValue(field.kind, values[field.key])}
                onChange={(e) => {
                  const next = fromInputValue(field.kind, e.target.value);
                  if (next !== null) onChange({ [field.key]: next } as Partial<Config>);
                }}
              />
            )}
            {field.hint ? <p className="text-xs text-muted-foreground">{field.hint}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
