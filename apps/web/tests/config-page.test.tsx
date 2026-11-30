import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ScenarioDraftProvider, useScenarioDraft } from "../src/state/scenario-draft";
import { ConfigPage } from "../src/features/config/ConfigPage";

vi.mock("../src/api/hooks", () => ({ usePresets: () => ({ data: { presets: { SPY: { years: [2000, 2001] } } }, isLoading: false }) }));

function Probe() {
  const { draft } = useScenarioDraft();
  return <div data-testid="capital">{draft.configDefaults.capitalInicial}</div>;
}

describe("ConfigPage", () => {
  it("edits simulation defaults in draft", () => {
    render(<ScenarioDraftProvider><ConfigPage /><Probe /></ScenarioDraftProvider>);
    fireEvent.change(screen.getByLabelText(/capital inicial/i), { target: { value: "1200000" } });
    expect(screen.getByTestId("capital").textContent).not.toBe("100000000");
  });
});
