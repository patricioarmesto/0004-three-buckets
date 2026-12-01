import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ScenarioDraftProvider, useScenarioDraft } from "../src/state/scenario-draft";
import { ParametersPage } from "../src/features/params/ParametersPage";

function DefaultsProbe() {
  const { draft } = useScenarioDraft();
  return <div data-testid="defaults-capital">{draft.configDefaults.capitalInicial}</div>;
}

describe("ParametersPage", () => {
  it("prefills from defaults and emits run request", () => {
    const onRun = vi.fn();
    render(<ScenarioDraftProvider><ParametersPage onRun={onRun} /><DefaultsProbe /></ScenarioDraftProvider>);
    expect(screen.getByLabelText(/año inicio/i)).toHaveValue(2000);
    fireEvent.click(screen.getByRole("button", { name: /ejecutar simulación/i }));
    expect(onRun).toHaveBeenCalled();
    expect(onRun.mock.calls[0]?.[0].config.capitalInicial).toBe(100000000);
  });

  it("applies and resets config overrides without mutating defaults", () => {
    const onRun = vi.fn();
    render(<ScenarioDraftProvider><ParametersPage onRun={onRun} /><DefaultsProbe /></ScenarioDraftProvider>);
    fireEvent.change(screen.getByLabelText(/capital inicial/i), { target: { value: "1200000" } });
    expect(screen.getByText(/modificado/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /ejecutar simulación/i }));
    expect(onRun.mock.calls.at(-1)?.[0].config.capitalInicial).toBe(120000000);
    expect(screen.getByTestId("defaults-capital")).toHaveTextContent("100000000");

    fireEvent.click(screen.getByRole("button", { name: /restablecer overrides/i }));
    fireEvent.click(screen.getByRole("button", { name: /ejecutar simulación/i }));
    expect(onRun.mock.calls.at(-1)?.[0].config.capitalInicial).toBe(100000000);
  });
});
