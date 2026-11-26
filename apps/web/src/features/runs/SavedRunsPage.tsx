import { useDeleteRun, useRuns } from "../../api/hooks";
import { ErrorBanner } from "../../components/ErrorBanner";

export function SavedRunsPage() {
  const runs = useRuns();
  const del = useDeleteRun();
  return (
    <section>
      <h2>Saved Runs</h2>
      <ErrorBanner error={runs.error} />
      {runs.isLoading ? <p>Loading…</p> : null}
      <ul>
        {runs.data?.runs.map((r: any) => (
          <li key={r.id}>
            {r.name} <button onClick={() => del.mutate(r.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
