import { useState } from "react";
import { parseSeriesCsv, seriesToCsv } from "../../lib/csv";
import { usePresets } from "../../api/hooks";

export function DataPage() {
  const presets = usePresets();
  const [csv, setCsv] = useState("year,value\n2000,-0.091\n2001,-0.1189");
  const [error, setError] = useState<string | null>(null);

  return (
    <section>
      <h2>Data</h2>
      {presets.data ? <p>Presets: {Object.keys(presets.data.presets).join(", ")}</p> : <p>Loading presets…</p>}
      <textarea aria-label="CSV" value={csv} onChange={(e) => setCsv(e.target.value)} rows={8} style={{ width: "100%" }} />
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button onClick={() => { try { parseSeriesCsv(csv); setError(null); } catch (e: any) { setError(e.message); } }}>Validate CSV</button>
        <button onClick={() => { try { const rows = parseSeriesCsv(csv); setCsv(seriesToCsv(rows)); setError(null); } catch (e: any) { setError(e.message); } }}>Normalize</button>
      </div>
      {error ? <p role="alert">{error}</p> : <p>CSV looks parseable.</p>}
    </section>
  );
}
