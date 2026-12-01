import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ScenarioDraftProvider, useScenarioDraft } from "../src/state/scenario-draft";
import { SimulationPage } from "../src/features/simulation/SimulationPage";

const mutateCreate = vi.fn();
vi.mock("../src/api/hooks", async () => {
  const actual = await vi.importActual<any>("../src/api/hooks");
  return {
    ...actual,
    useSimulate: () => ({ mutate: vi.fn(), data: null, error: null, isPending: false }),
    useCreateRun: () => ({ mutate: mutateCreate, error: null, isPending: false })
  };
});

const sampleRows = [{ anio: 2000, b1: 100, b2: 200, b3: 300, total: 600, retiroFinal: 400000, tasaRetiro: 0.04, gkAccion: "—" }];
const defaultResult = { rows: sampleRows };

function Seeded({ children, result = defaultResult }: { children: React.ReactNode; result?: unknown }) {
  const { setDraft } = useScenarioDraft();
  React.useEffect(() => {
    setDraft((d) => ({ ...d, simulationResult: result }));
  }, [setDraft, result]);
  return <>{children}</>;
}

import React from "react";

describe("SimulationPage", () => {
  it("shows empty state before first run", () => {
    const qc = new QueryClient();
    render(<QueryClientProvider client={qc}><ScenarioDraftProvider><SimulationPage /></ScenarioDraftProvider></QueryClientProvider>);
    expect(screen.getByText(/configurá.*ejecutá|ejecutar simulación/i)).toBeInTheDocument();
  });

  it("renders loaded draft simulation result and exposes share/save actions", async () => {
    const qc = new QueryClient();
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    render(
      <QueryClientProvider client={qc}>
        <ScenarioDraftProvider>
          <Seeded><SimulationPage /></Seeded>
        </ScenarioDraftProvider>
      </QueryClientProvider>
    );
    expect(await screen.findByText(/capital final/i)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /^compartir$/i })[0]!);
    fireEvent.click(screen.getAllByRole("button", { name: /^guardar corrida$/i })[0]!);
    fireEvent.change(screen.getByLabelText(/nombre de corrida/i), { target: { value: "Mi corrida" } });
    fireEvent.click(screen.getByRole("button", { name: /confirmar guardado/i }));
    expect(mutateCreate).toHaveBeenCalled();
  });

  it("renders array-shaped saved results", async () => {
    const qc = new QueryClient();
    render(
      <QueryClientProvider client={qc}>
        <ScenarioDraftProvider>
          <Seeded result={sampleRows}><SimulationPage /></Seeded>
        </ScenarioDraftProvider>
      </QueryClientProvider>
    );
    expect(await screen.findByText(/capital final/i)).toBeInTheDocument();
  });
});
