import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MoneyInput } from "../src/components/MoneyInput";

describe("MoneyInput", () => {
  it("associates its visible label with the input", () => {
    const { container } = render(<MoneyInput label="Capital inicial" cents={100000} onChange={() => {}} />);
    const input = screen.getByLabelText("Capital inicial");
    const label = container.querySelector("label");

    expect(input.id).toBeTruthy();
    expect(label).toHaveAttribute("for", input.id);
  });
});
