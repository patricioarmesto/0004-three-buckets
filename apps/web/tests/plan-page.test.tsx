import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PlanNextYearPage } from "../src/features/plan/PlanNextYearPage";

vi.mock("../src/api/hooks", () => ({
  usePlanNextYear: () => ({
    mutate: (_payload: unknown, opts: any) => opts?.onSuccess?.({
      resultado: {
        gkAccion: "—",
        retiroBase: 4800000,
        retiroFinal: 4800000,
        tasaRetiro: 0.05,
        acciones: ["No vender B3 (mercado en baja)"],
        alertas: [],
        b1: 120000,
        b2: 21600000,
        b3: 62400000,
        total: 84120000
      },
      estado: { b1Min: 6000000, b2Min: 14400000, b2Obj: 21600000, umbralRec: 0.06, umbralAum: 0.04 }
    }),
    isPending: false,
    error: null
  })
}));

function renderWithClient(ui: React.ReactElement) {
  const qc = new QueryClient();
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe("PlanNextYearPage", () => {
  it("shows plan action after submit", async () => {
    renderWithClient(<PlanNextYearPage />);
    expect(screen.getByRole("heading", { name: /plan próximo año/i })).toBeInTheDocument();
    screen.getByRole("button", { name: /calcular plan|plan next year/i }).click();
    expect(await screen.findByText(/Guyton-Klinger/i)).toBeInTheDocument();
    expect(screen.getByText(/No vender B3/)).toBeInTheDocument();
  });
});
