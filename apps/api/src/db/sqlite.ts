import Database from "better-sqlite3";

export type Db = Database.Database;

export function openDb(path: string): Db {
  if (path === ":memory:") {
    const db = new Database(":memory:");
    db.pragma("journal_mode = WAL");
    migrate(db);
    return db;
  }
  const db = new Database(path);
  db.pragma("journal_mode = WAL");
  migrate(db);
  return db;
}

export function migrate(db: Db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS saved_runs (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      schema_version INTEGER NOT NULL,
      scenario_json TEXT NOT NULL,
      result_json TEXT,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS saved_runs_updated_at_idx ON saved_runs(updated_at DESC);
  `);
}
