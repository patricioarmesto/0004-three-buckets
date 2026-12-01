import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatMoneyARS } from "@/lib/format";

const CHART_COLORS = {
  grid: "hsl(var(--chart-grid))",
  bucket1: "hsl(var(--chart-1))",
  bucket2: "hsl(var(--chart-2))",
  bucket3: "hsl(var(--chart-3))",
  total: "hsl(var(--chart-4))"
};

export function SimulationCharts({ rows }: { rows: any[] }) {
  const data = rows.map((r) => ({
    year: r.anio,
    "Bucket 1": r.b1 / 100,
    "Bucket 2": r.b2 / 100,
    "Bucket 3": r.b3 / 100,
    Total: r.total / 100
  }));
  return (
    <Card>
      <CardHeader><h3 className="font-medium">Evolución de buckets</h3></CardHeader>
      <CardContent className="h-[320px]">
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
            <XAxis dataKey="year" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} stroke={CHART_COLORS.grid} />
            <YAxis
              tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              stroke={CHART_COLORS.grid}
            />
            <Tooltip
              formatter={(v: number) => formatMoneyARS(Math.round(v * 100))}
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "0.5rem",
                color: "hsl(var(--foreground))"
              }}
              labelStyle={{ color: "hsl(var(--foreground))" }}
            />
            <Legend />
            <Line type="monotone" dataKey="Bucket 1" stroke={CHART_COLORS.bucket1} dot={false} />
            <Line type="monotone" dataKey="Bucket 2" stroke={CHART_COLORS.bucket2} dot={false} />
            <Line type="monotone" dataKey="Bucket 3" stroke={CHART_COLORS.bucket3} dot={false} />
            <Line type="monotone" dataKey="Total" stroke={CHART_COLORS.total} dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
