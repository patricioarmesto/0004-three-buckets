import { randomUUID } from "node:crypto";
import type { Db } from "./sqlite";

export interface SavedRunRow {
  id: string;
  name: string;
  schema_version: number;
  scenario_json: string;
  result_json: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface SavedRun {
  id: string;
  name: string;
  schemaVersion: number;
  scenario: unknown;
  result?: unknown;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

function toRun(row: SavedRunRow): SavedRun {
  return {
    id: row.id,
    name: row.name,
    schemaVersion: row.schema_version,
    scenario: JSON.parse(row.scenario_json),
    ...(row.result_json ? { result: JSON.parse(row.result_json) } : {}),
    ...(row.notes ? { notes: row.notes } : {}),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function createRunsRepo(db: Db) {
  return {
    list(): SavedRun[] {
      const rows = db.prepare("SELECT * FROM saved_runs ORDER BY updated_at DESC").all() as SavedRunRow[];
      return rows.map(toRun);
    },
    get(id: string): SavedRun | undefined {
      const row = db.prepare("SELECT * FROM saved_runs WHERE id = ?").get(id) as SavedRunRow | undefined;
      return row ? toRun(row) : undefined;
    },
    create(input: { name: string; schemaVersion: number; scenario: unknown; result?: unknown; notes?: string }): SavedRun {
      if (input.schemaVersion !== 1) {
        throw Object.assign(new Error("Unsupported schema version"), { statusCode: 400, code: "INVALID_INPUT" });
      }
      const now = new Date().toISOString();
      const run: SavedRun = {
        id: randomUUID(),
        name: input.name,
        schemaVersion: input.schemaVersion,
        scenario: input.scenario,
        ...(input.result !== undefined ? { result: input.result } : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
        createdAt: now,
        updatedAt: now
      };
      db.prepare(
        "INSERT INTO saved_runs (id,name,schema_version,scenario_json,result_json,notes,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)"
      ).run(
        run.id,
        run.name,
        run.schemaVersion,
        JSON.stringify(run.scenario),
        run.result === undefined ? null : JSON.stringify(run.result),
        run.notes ?? null,
        run.createdAt,
        run.updatedAt
      );
      return run;
    },
    update(id: string, patch: { name?: string; scenario?: unknown; result?: unknown; notes?: string }): SavedRun | undefined {
      const existing = this.get(id);
      if (!existing) return undefined;
      const next: SavedRun = {
        ...existing,
        ...(patch.name !== undefined ? { name: patch.name } : {}),
        ...(patch.scenario !== undefined ? { scenario: patch.scenario } : {}),
        ...(patch.result !== undefined ? { result: patch.result } : {}),
        ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
        updatedAt: new Date().toISOString()
      };
      db.prepare(
        "UPDATE saved_runs SET name=?, scenario_json=?, result_json=?, notes=?, updated_at=? WHERE id=?"
      ).run(
        next.name,
        JSON.stringify(next.scenario),
        next.result === undefined ? null : JSON.stringify(next.result),
        next.notes ?? null,
        next.updatedAt,
        id
      );
      return next;
    },
    delete(id: string): boolean {
      const info = db.prepare("DELETE FROM saved_runs WHERE id = ?").run(id);
      return info.changes > 0;
    }
  };
}
