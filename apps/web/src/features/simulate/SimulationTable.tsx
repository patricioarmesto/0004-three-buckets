import { formatCentsUSD } from "../../lib/format";

export function SimulationTable({ rows }: { rows: any[] }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table>
        <thead>
          <tr>
            <th>Year</th><th>Withdrawal</th><th>Rate</th><th>GK</th><th>B1</th><th>B2</th><th>B3</th><th>Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.anio}>
              <td>{r.anio}</td>
              <td>{formatCentsUSD(r.retiroFinal)}</td>
              <td>{(r.tasaRetiro * 100).toFixed(2)}%</td>
              <td>{r.gkAccion}</td>
              <td>{formatCentsUSD(r.b1)}</td>
              <td>{formatCentsUSD(r.b2)}</td>
              <td>{formatCentsUSD(r.b3)}</td>
              <td>{formatCentsUSD(r.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
