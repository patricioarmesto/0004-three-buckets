export interface ApiEnv {
  port: number;
  databasePath: string;
}

export function readEnv(overrides: Partial<ApiEnv> = {}): ApiEnv {
  return {
    port: overrides.port ?? Number(process.env.PORT ?? 3001),
    databasePath: overrides.databasePath ?? process.env.DATABASE_PATH ?? "/data/three-buckets.db"
  };
}
