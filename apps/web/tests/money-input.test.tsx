import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MoneyInput } from "../src/components/MoneyInput";

describe("MoneyInput", () => {
  it("associates its visible label with the input", () => {
    const { container } = render(<MoneyInput label="Capital inicial" cents={100000} onChange={() => {}} />);
    const input = screen.getByLabelText("Capital inicial");
    const label = container.querySelector("label");

    expect(input.id).toBeTruthy();
    expect(label).toHaveAttribute("for", input.id);
  });

  it("formats USD money on blur and emits cents", () => {
    const onChange = vi.fn();
    render(<MoneyInput label="Capital inicial" cents={100000000} onChange={onChange} />);
    const input = screen.getByLabelText("Capital inicial") as HTMLInputElement;

    expect(input.value.replace(/\u00a0/g, " ")).toContain("$1,000,000.00");
    fireEvent.change(input, { target: { value: "1250000" } });
    fireEvent.blur(input);

    expect(onChange).toHaveBeenCalledWith(125000000);
    expect(input.value.replace(/\u00a0/g, " ")).toContain("$1,250,000.00");
  });
});
