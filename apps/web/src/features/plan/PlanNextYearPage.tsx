import { useState } from "react";
import { usePlanNextYear } from "../../api/hooks";
import { ErrorBanner } from "../../components/ErrorBanner";
import { formatCentsUSD } from "../../lib/format";

export function PlanNextYearPage() {
  const plan = usePlanNextYear();
  const [result, setResult] = useState<any>(null);
  const [form, setForm] = useState({
    b1: 6000000, b2: 21600000, b3: 62400000, retiroMensual: 400000, gastosEsenciales: 250000, aniosRestantes: 30, prevRetRv: -15
  });

  return (
    <section>
      <h2>Plan Next Year</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          plan.mutate(
            { ...form, prevRetRv: form.prevRetRv / 100, config: {} },
            { onSuccess: setResult }
          );
        }}
        style={{ display: "grid", gap: 8, maxWidth: 420 }}
      >
        {(["b1","b2","b3","retiroMensual","gastosEsenciales","aniosRestantes","prevRetRv"] as const).map((k) => (
          <label key={k}>
            {k}
            <input aria-label={k} type="number" value={form[k]} onChange={(e) => setForm({ ...form, [k]: Number(e.target.value) })} />
          </label>
        ))}
        <button type="submit">Plan next year</button>
      </form>
      <ErrorBanner error={plan.error} />
      {result ? (
        <div>
          <h3>Guyton-Klinger: {result.resultado.gkAccion}</h3>
          <p>Retiro: {formatCentsUSD(result.resultado.retiroFinal)} | Tasa: {(result.resultado.tasaRetiro * 100).toFixed(2)}%</p>
          <ul>{result.resultado.acciones.map((a: string) => <li key={a}>{a}</li>)}</ul>
          <p>Total: {formatCentsUSD(result.resultado.total)}</p>
        </div>
      ) : null}
    </section>
  );
}
