import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ScenarioDraftProvider, useScenarioDraft } from "../src/state/scenario-draft";
import { ConfigPage } from "../src/features/config/ConfigPage";

vi.mock("../src/api/hooks", () => ({
  usePresets: () => ({
    data: {
      presets: {
        SPY: { years: [2000, 2001, 2026] },
        QQQ: { years: [2000, 2001] },
        BONOS: { years: [2000, 2001] },
        INFLACION: { years: [2000, 2001] }
      }
    },
    isLoading: false
  })
}));

function Probe() {
  const { draft } = useScenarioDraft();
  return (
    <div>
      <div data-testid="capital">{draft.configDefaults.capitalInicial}</div>
      <div data-testid="bonos">{JSON.stringify(draft.customBonos)}</div>
    </div>
  );
}

describe("ConfigPage", () => {
  it("edits simulation defaults and exposes coverage notes", () => {
    render(<ScenarioDraftProvider><ConfigPage /><Probe /></ScenarioDraftProvider>);
    expect(screen.getByRole("heading", { name: /cómo funciona el sistema/i })).toBeInTheDocument();
    expect(screen.getByText(/estrategia de retiro con 3 buckets/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/capital inicial/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/umbral de venta forzada Bucket 2 \(meses\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/banda de rebalanceo Bucket 3 \(%\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/GK recorte \(%\)/i)).toBeInTheDocument();
    expect(screen.getByText(/cobertura SPY: 2000–2026/i)).toBeInTheDocument();
    expect(screen.getByText(/2026 es YTD/i)).toBeInTheDocument();
    const capitalInput = screen.getByLabelText(/capital inicial/i) as HTMLInputElement;
    expect(capitalInput.value.replace(/\u00a0/g, " ")).toContain("$1,000,000.00");
    fireEvent.change(capitalInput, { target: { value: "1200000" } });
    fireEvent.blur(capitalInput);
    expect(screen.getByTestId("capital").textContent).toBe("120000000");
  });

  it("validates, applies, and exports custom market series", () => {
    render(<ScenarioDraftProvider><ConfigPage /><Probe /></ScenarioDraftProvider>);
    fireEvent.change(screen.getByLabelText(/CSV Bonos/i), { target: { value: "year,value\n2000,0.05\n2001,0.04" } });
    fireEvent.click(screen.getByRole("button", { name: /aplicar bonos custom/i }));
    expect(JSON.parse(screen.getByTestId("bonos").textContent ?? "{}")).toEqual({ "2000": 0.05, "2001": 0.04 });
    fireEvent.click(screen.getByRole("button", { name: /exportar equity/i }));
    expect(screen.getByLabelText(/CSV Equity/i)).toHaveValue("year,value\n2000,-0.091\n2001,-0.1189");
  });
});
