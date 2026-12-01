import { useEffect, useState, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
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

type Theme = "light" | "dark";

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  try {
    const stored = window.localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // ignore storage access errors
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function AppShell({
  activeSection,
  onSectionChange,
  children
}: {
  activeSection: SectionId;
  onSectionChange: (id: SectionId) => void;
  children: ReactNode;
}) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      window.localStorage.setItem("theme", theme);
    } catch {
      // ignore storage access errors
    }
  }, [theme]);

  const navButton = (item: { id: SectionId; label: string }, primary: boolean) => (
    <Button
      key={item.id}
      type="button"
      variant={activeSection === item.id ? "default" : "outline"}
      aria-pressed={activeSection === item.id}
      className={cn(!primary && activeSection !== item.id && "text-muted-foreground")}
      onClick={() => onSectionChange(item.id)}
    >
      {item.label}
    </Button>
  );
  return (
    <main data-testid="app-shell" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      <header className="mb-8 rounded-xl border border-border bg-card/80 px-5 py-5 shadow-panel backdrop-blur-sm sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">0004 / Planificador</p>
            <div className="mt-2 max-w-3xl">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">0004 Three Buckets</h1>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Planificador de retiro con estrategia de 3 buckets y reglas Guyton-Klinger. Configurá defaults, definí la corrida y analizá resultados.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 self-start">
            <p className="hidden text-xs text-muted-foreground lg:block lg:text-right">Cifras en pesos AR · Datos históricos con 2026 YTD donde aplica</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
              <span className="ml-2 hidden sm:inline">{theme === "dark" ? "Claro" : "Oscuro"}</span>
            </Button>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground lg:hidden">Cifras en pesos AR · Datos históricos con 2026 YTD donde aplica</p>
        <nav aria-label="Secciones" className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">{PRIMARY.map((i) => navButton(i, true))}</div>
          <div className="flex flex-wrap gap-2">{SECONDARY.map((i) => navButton(i, false))}</div>
        </nav>
      </header>
      {children}
    </main>
  );
}
