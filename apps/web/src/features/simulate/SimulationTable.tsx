import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatAction, formatMoneyARS } from "@/lib/format";

export function SimulationTable({ rows }: { rows: any[] }) {
  return (
    <Card>
      <CardHeader><h3 className="font-medium">Detalle anual</h3></CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-sm">
          <thead className="text-left text-muted-foreground border-b border-border">
            <tr>
              <th className="py-2 pr-3 font-medium">Año</th>
              <th className="py-2 pr-3 font-medium">Retiro</th>
              <th className="py-2 pr-3 font-medium">Tasa</th>
              <th className="py-2 pr-3 font-medium">GK</th>
              <th className="py-2 pr-3 font-medium">Bucket 1</th>
              <th className="py-2 pr-3 font-medium">Bucket 2</th>
              <th className="py-2 pr-3 font-medium">Bucket 3</th>
              <th className="py-2 pr-3 font-medium">Total</th>
              <th className="py-2 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.anio} className="border-b border-border/60 align-top">
                <td className="py-2 pr-3 font-mono tabular-nums">{r.anio}</td>
                <td className="py-2 pr-3 font-mono tabular-nums">{formatMoneyARS(r.retiroFinal)}</td>
                <td className="py-2 pr-3 font-mono tabular-nums">{(r.tasaRetiro * 100).toFixed(2)}%</td>
                <td className="py-2 pr-3 text-foreground">{r.gkAccion}</td>
                <td className="py-2 pr-3 font-mono tabular-nums">{formatMoneyARS(r.b1)}</td>
                <td className="py-2 pr-3 font-mono tabular-nums">{formatMoneyARS(r.b2)}</td>
                <td className="py-2 pr-3 font-mono tabular-nums">{formatMoneyARS(r.b3)}</td>
                <td className="py-2 pr-3 font-mono tabular-nums">{formatMoneyARS(r.total)}</td>
                <td className="py-2 text-muted-foreground">
                  {r.acciones?.length ? (
                    <ul className="list-disc pl-4 space-y-0.5 text-xs leading-5 text-foreground/90">
                      {r.acciones.map((a: string, i: number) => (
                        <li key={`${r.anio}-${i}-${a}`}>{formatAction(a)}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-xs text-muted-foreground">Sin acciones</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
