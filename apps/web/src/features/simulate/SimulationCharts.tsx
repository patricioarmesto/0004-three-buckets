import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatMoneyARS } from "@/lib/format";

export function SimulationCharts({ rows }: { rows: any[] }) {
  const data = rows.map((r) => ({ year: r.anio, B1: r.b1 / 100, B2: r.b2 / 100, B3: r.b3 / 100, Total: r.total / 100 }));
  return (
    <Card>
      <CardHeader><h3 className="font-medium">Evolución de buckets</h3></CardHeader>
      <CardContent className="h-[320px]">
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid stroke="#D9DEE5" strokeDasharray="3 3" />
            <XAxis dataKey="year" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={(v) => `$${Math.round(v / 1000)}k`} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v: number) => formatMoneyARS(Math.round(v * 100))} />
            <Legend />
            <Line type="monotone" dataKey="B1" stroke="#7A8A99" dot={false} />
            <Line type="monotone" dataKey="B2" stroke="#A56A1B" dot={false} />
            <Line type="monotone" dataKey="B3" stroke="#2F7A5B" dot={false} />
            <Line type="monotone" dataKey="Total" stroke="#2B5C8A" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
