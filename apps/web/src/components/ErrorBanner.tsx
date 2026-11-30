import { Alert } from "@/components/ui/alert";
import { ApiError } from "../api/client";

export function ErrorBanner({ error }: { error: unknown }) {
  if (!error) return null;
  const e = error as Partial<ApiError> & { message?: string };
  return (
    <Alert variant="destructive" role="alert" className="my-3">
      <div className="font-medium">{e.code ?? "Error"}: {e.message ?? "Unknown error"}</div>
      {e.details ? <pre className="mt-2 overflow-auto text-xs">{JSON.stringify(e.details, null, 2)}</pre> : null}
    </Alert>
  );
}
