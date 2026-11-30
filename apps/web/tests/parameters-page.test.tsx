import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ScenarioDraftProvider } from "../src/state/scenario-draft";
import { ParametersPage } from "../src/features/params/ParametersPage";

describe("ParametersPage", () => {
  it("prefills from defaults and emits run request", () => {
    const onRun = vi.fn();
    render(<ScenarioDraftProvider><ParametersPage onRun={onRun} /></ScenarioDraftProvider>);
    expect(screen.getByLabelText(/año inicio/i)).toHaveValue(2000);
    fireEvent.click(screen.getByRole("button", { name: /ejecutar simulación/i }));
    expect(onRun).toHaveBeenCalled();
    expect(onRun.mock.calls[0]?.[0].config.capitalInicial).toBe(100000000);
  });
});
