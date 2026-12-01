import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatMoneyARS } from "@/lib/format";

export function SimulationTable({ rows }: { rows: any[] }) {
  return (
    <Card>
      <CardHeader><h3 className="font-medium">Detalle anual</h3></CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground border-b border-border">
            <tr>
              <th className="py-2 pr-2">Año</th><th className="py-2 pr-2">Retiro</th><th className="py-2 pr-2">Tasa</th><th className="py-2 pr-2">GK</th><th className="py-2 pr-2">B1</th><th className="py-2 pr-2">B2</th><th className="py-2 pr-2">B3</th><th className="py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.anio} className="border-b border-border/60">
                <td className="py-1.5 pr-2 font-mono">{r.anio}</td>
                <td className="py-1.5 pr-2 font-mono">{formatMoneyARS(r.retiroFinal)}</td>
                <td className="py-1.5 pr-2 font-mono">{(r.tasaRetiro * 100).toFixed(2)}%</td>
                <td className="py-1.5 pr-2">{r.gkAccion}</td>
                <td className="py-1.5 pr-2 font-mono">{formatMoneyARS(r.b1)}</td>
                <td className="py-1.5 pr-2 font-mono">{formatMoneyARS(r.b2)}</td>
                <td className="py-1.5 pr-2 font-mono">{formatMoneyARS(r.b3)}</td>
                <td className="py-1.5 font-mono">{formatMoneyARS(r.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
