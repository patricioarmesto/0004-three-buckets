import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "../src/components/AppShell";

describe("AppShell", () => {
  it("renders primary hierarchy before secondary sections", () => {
    render(
      <AppShell activeSection="config" onSectionChange={vi.fn()}>
        <div>content</div>
      </AppShell>
    );
    expect(screen.getByRole("navigation", { name: /secciones/i })).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    const config = screen.getByRole("button", { name: /1 configuración/i });
    const params = screen.getByRole("button", { name: /2 parámetros/i });
    const sim = screen.getByRole("button", { name: /3 simulación/i });
    expect(config).toBeInTheDocument();
    expect(params).toBeInTheDocument();
    expect(sim).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /plan próximo año/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /corridas guardadas/i })).toBeInTheDocument();
    expect(config.compareDocumentPosition(params) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
