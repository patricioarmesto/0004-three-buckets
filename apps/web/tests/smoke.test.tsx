import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { App } from "../src/App";

describe("web scaffold", () => {
  it("renders heading", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /0004 three buckets/i })).toBeInTheDocument();
    expect(screen.getByTestId("app-shell")).toBeInTheDocument();
  });
});
