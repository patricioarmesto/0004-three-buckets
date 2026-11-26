import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SimulatePage } from "../src/features/simulate/SimulatePage";

function renderWithClient(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe("SimulatePage", () => {
  it("renders simulate controls and run button", () => {
    renderWithClient(<SimulatePage />);
    expect(screen.getByRole("button", { name: /run simulation/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/start year/i)).toBeInTheDocument();
  });
});
