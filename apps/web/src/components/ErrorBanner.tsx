import { ApiError } from "../api/client";

export function ErrorBanner({ error }: { error: unknown }) {
  if (!error) return null;
  const e = error as Partial<ApiError> & { message?: string };
  return (
    <div role="alert" style={{ background: "#fee", border: "1px solid #f99", padding: 12, margin: "12px 0" }}>
      <strong>{e.code ?? "Error"}</strong>: {e.message ?? "Unknown error"}
      {e.details ? <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(e.details, null, 2)}</pre> : null}
    </div>
  );
}
