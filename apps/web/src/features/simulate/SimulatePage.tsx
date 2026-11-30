import { useState } from "react";
import { useSimulate } from "../../api/hooks";
import { ErrorBanner } from "../../components/ErrorBanner";
import { formatCentsUSD } from "../../lib/format";
import { SimulationCharts } from "./SimulationCharts";
import { SimulationTable } from "./SimulationTable";

export function SimulatePage({ externalSim }: { externalSim?: ReturnType<typeof useSimulate> } = {}) {
  const localSim = useSimulate();
  const sim = externalSim ?? localSim;
  const [anioInicio, setAnioInicio] = useState(2000);
  const [anioFin, setAnioFin] = useState(2024);
  const [preset, setPreset] = useState<"SPY" | "QQQ">("SPY");

  return (
    <section>
      <h2>Simulate</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sim.mutate({ preset, anioInicio, anioFin, config: {} });
        }}
        style={{ display: "grid", gap: 8, maxWidth: 420 }}
      >
        <label>
          Preset
          <select aria-label="Preset" value={preset} onChange={(e) => setPreset(e.target.value as "SPY" | "QQQ")}>
            <option value="SPY">SPY</option>
            <option value="QQQ">QQQ</option>
          </select>
        </label>
        <label>
          Start Year
          <input aria-label="Start Year" type="number" value={anioInicio} onChange={(e) => setAnioInicio(Number(e.target.value))} />
        </label>
        <label>
          End Year
          <input aria-label="End Year" type="number" value={anioFin} onChange={(e) => setAnioFin(Number(e.target.value))} />
        </label>
        <button type="submit">Run simulation</button>
      </form>
      <ErrorBanner error={sim.error} />
      {sim.data ? (
        <>
          <p>
            Rows: {sim.data.rows.length} | Final total: {formatCentsUSD(sim.data.rows.at(-1)?.total ?? 0)}
          </p>
          <SimulationCharts rows={sim.data.rows} />
          <SimulationTable rows={sim.data.rows} />
        </>
      ) : null}
    </section>
  );
}
