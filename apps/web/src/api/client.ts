export class ApiError extends Error {
  status: number;
  code: string;
  details: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {})
    }
  });
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  const json = text ? JSON.parse(text) : undefined;
  if (!res.ok) {
    const err = json?.error;
    throw new ApiError(res.status, err?.code ?? "HTTP_ERROR", err?.message ?? res.statusText, err?.details);
  }
  return json as T;
}

export const api = {
  health: () => request<{ ok: boolean }>("/api/health"),
  presets: () => request<any>("/api/market-data/presets"),
  simulate: (payload: unknown) => request<any>("/api/simulate", { method: "POST", body: JSON.stringify(payload) }),
  planNextYear: (payload: unknown) => request<any>("/api/plan-next-year", { method: "POST", body: JSON.stringify(payload) }),
  listRuns: () => request<{ runs: any[] }>("/api/runs"),
  createRun: (payload: unknown) => request<any>("/api/runs", { method: "POST", body: JSON.stringify(payload) }),
  updateRun: (id: string, payload: unknown) => request<any>(`/api/runs/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteRun: (id: string) => request<void>(`/api/runs/${id}`, { method: "DELETE" })
};
