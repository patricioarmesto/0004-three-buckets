import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ScenarioDraftProvider } from "../src/state/scenario-draft";
import { SavedRunsPage } from "../src/features/runs/SavedRunsPage";

const mutateDelete = vi.fn();
let deleteError: unknown = null;
const savedResult = [{ anio: 2000 }];
vi.mock("../src/api/hooks", () => ({
  useRuns: () => ({ data: { runs: [{ id: "1", name: "Base", updatedAt: "2026-01-01T00:00:00Z", scenario: { preset: "SPY", anioInicio: 2000, anioFin: 2024, config: { capitalInicial: 150000000 } }, result: savedResult }] }, isLoading: false, error: null }),
  useDeleteRun: () => ({ mutate: mutateDelete, error: deleteError })
}));

function renderPage(onLoadRun = vi.fn()) {
  const qc = new QueryClient();
  return render(<QueryClientProvider client={qc}><ScenarioDraftProvider><SavedRunsPage onLoadRun={onLoadRun} /></ScenarioDraftProvider></QueryClientProvider>);
}

describe("SavedRunsPage", () => {
  it("renders saved runs and confirms before deleting", async () => {
    renderPage();
    expect(screen.getByText(/Base/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /eliminar/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /confirmar/i }));
    expect(mutateDelete).toHaveBeenCalledWith("1");
  });

  it("shows delete errors", () => {
    deleteError = { message: "No se pudo eliminar" };
    try {
      renderPage();
      expect(screen.getByText(/no se pudo eliminar/i)).toBeInTheDocument();
    } finally {
      deleteError = null;
    }
  });

  it("loads a saved run into overrides with its result", () => {
    const onLoadRun = vi.fn();
    renderPage(onLoadRun);
    fireEvent.click(screen.getByRole("button", { name: /cargar/i }));
    const draft = onLoadRun.mock.calls[0]?.[0];
    expect(draft.runOverrides.capitalInicial).toBe(150000000);
    expect(draft.configDefaults.capitalInicial).not.toBe(150000000);
    expect(draft.simulationResult).toBe(savedResult);
  });
});
