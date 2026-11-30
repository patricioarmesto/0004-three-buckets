import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type SectionId = "config" | "params" | "simulation" | "plan" | "runs";

const PRIMARY: Array<{ id: SectionId; label: string }> = [
  { id: "config", label: "1 Configuración" },
  { id: "params", label: "2 Parámetros" },
  { id: "simulation", label: "3 Simulación" }
];

const SECONDARY: Array<{ id: SectionId; label: string }> = [
  { id: "plan", label: "Plan próximo año" },
  { id: "runs", label: "Corridas guardadas" }
];

export function AppShell({
  activeSection,
  onSectionChange,
  children
}: {
  activeSection: SectionId;
  onSectionChange: (id: SectionId) => void;
  children: ReactNode;
}) {
  const navButton = (item: { id: SectionId; label: string }, primary: boolean) => (
    <Button
      key={item.id}
      type="button"
      variant={activeSection === item.id ? "default" : "outline"}
      aria-pressed={activeSection === item.id}
      className={cn(!primary && "text-muted-foreground")}
      onClick={() => onSectionChange(item.id)}
    >
      {item.label}
    </Button>
  );
  return (
    <main data-testid="app-shell" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <header className="mb-6 border-b border-border pb-4">
        <p className="font-mono text-xs text-muted-foreground">0004 / PLANIFICADOR</p>
        <h1 className="text-2xl font-semibold tracking-tight">0004 Three Buckets</h1>
        <p className="text-sm text-muted-foreground">Planificador de retiro · 3 buckets + Guyton-Klinger</p>
        <nav aria-label="Secciones" className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-2">{PRIMARY.map((i) => navButton(i, true))}</div>
          <div className="ml-auto flex flex-wrap gap-2">{SECONDARY.map((i) => navButton(i, false))}</div>
        </nav>
      </header>
      {children}
    </main>
  );
}
