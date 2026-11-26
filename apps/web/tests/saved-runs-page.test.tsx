import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SavedRunsPage } from "../src/features/runs/SavedRunsPage";

vi.mock("../src/api/hooks", () => ({
  useRuns: () => ({ data: { runs: [{ id: "1", name: "Base", updatedAt: "2026-01-01T00:00:00Z" }] }, isLoading: false, error: null }),
  useDeleteRun: () => ({ mutate: vi.fn() })
}));

describe("SavedRunsPage", () => {
  it("renders saved runs", () => {
    const qc = new QueryClient();
    render(<QueryClientProvider client={qc}><SavedRunsPage /></QueryClientProvider>);
    expect(screen.getByText(/Base/)).toBeInTheDocument();
  });
});
