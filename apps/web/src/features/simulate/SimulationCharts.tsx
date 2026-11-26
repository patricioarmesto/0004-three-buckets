import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { centsToDollarString } from "@three-buckets/shared";

export function SimulationCharts({ rows }: { rows: any[] }) {
  const data = rows.map((r) => ({
    anio: r.anio,
    B1: Number(centsToDollarString(r.b1)),
    B2: Number(centsToDollarString(r.b2)),
    B3: Number(centsToDollarString(r.b3)),
    Total: Number(centsToDollarString(r.total)),
    Retiro: Number(centsToDollarString(r.retiroFinal))
  }));
  return (
    <div style={{ width: "100%", height: 320 }}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <XAxis dataKey="anio" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="B1" stroke="#8884d8" dot={false} />
          <Line type="monotone" dataKey="B2" stroke="#82ca9d" dot={false} />
          <Line type="monotone" dataKey="B3" stroke="#ff7300" dot={false} />
          <Line type="monotone" dataKey="Total" stroke="#111" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
