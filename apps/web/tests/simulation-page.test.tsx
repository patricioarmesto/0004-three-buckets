import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ScenarioDraftProvider } from "../src/state/scenario-draft";
import { SimulationPage } from "../src/features/simulation/SimulationPage";

vi.mock("../src/api/hooks", async () => {
  const actual = await vi.importActual<any>("../src/api/hooks");
  return { ...actual, useSimulate: () => ({ mutate: vi.fn(), data: null, error: null, isPending: false }) };
});

describe("SimulationPage", () => {
  it("shows empty state before first run", () => {
    const qc = new QueryClient();
    render(<QueryClientProvider client={qc}><ScenarioDraftProvider><SimulationPage /></ScenarioDraftProvider></QueryClientProvider>);
    expect(screen.getByText(/configurá.*ejecutá|ejecutar simulación/i)).toBeInTheDocument();
  });
});
