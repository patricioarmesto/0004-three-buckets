import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PlanNextYearPage } from "../src/features/plan/PlanNextYearPage";

const mutatePlan = vi.fn((_payload: unknown, opts: any) =>
  opts?.onSuccess?.({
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
  })
);

vi.mock("../src/api/hooks", () => ({
  usePlanNextYear: () => ({ mutate: mutatePlan, isPending: false, error: null })
}));

function renderWithClient(ui: React.ReactElement) {
  const qc = new QueryClient();
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe("PlanNextYearPage", () => {
  it("uses USD money inputs and shows plan action after submit", async () => {
    renderWithClient(<PlanNextYearPage />);
    const b1 = screen.getByLabelText(/^Bucket 1$/i) as HTMLInputElement;
    expect(b1.value.replace(/\u00a0/g, " ")).toContain("$60,000.00");

    fireEvent.change(b1, { target: { value: "70000" } });
    fireEvent.blur(b1);
    fireEvent.click(screen.getByRole("button", { name: /calcular plan/i }));

    expect(mutatePlan).toHaveBeenCalled();
    expect((mutatePlan.mock.calls[0]?.[0] as any).b1).toBe(7000000);
    expect(await screen.findByText(/Guyton-Klinger/i)).toBeInTheDocument();
    expect(screen.getByText(/No vender B3/)).toBeInTheDocument();
  });
});
