export interface YearValue { year: number; value: number }

export function parseSeriesCsv(csv: string): YearValue[] {
  const lines = csv.trim().split(/\r?\n/).filter(Boolean);
  const rows = lines.slice(1);
  const seen = new Set<number>();
  return rows.map((line) => {
    const [y, v] = line.split(",");
    const year = Number(y);
    const value = Number(v);
    if (!Number.isInteger(year) || !Number.isFinite(value)) throw new Error(`invalid row: ${line}`);
    if (seen.has(year)) throw new Error(`duplicate year ${year}`);
    seen.add(year);
    return { year, value };
  });
}

export function seriesToCsv(rows: YearValue[]): string {
  return ["year,value", ...rows.map((r) => `${r.year},${r.value}`)].join("\n");
}
