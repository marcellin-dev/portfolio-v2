"use client";

import { useState } from "react";
import QuickSimulator from "./quick/QuickSimulator";
import AdvancedSimulator from "./advanced/AdvancedSimulator";
import type { ToolComponentProps } from "@/features/free-tools/types";
import type { SimulationMode } from "../types";

type ActiveMode = Extract<SimulationMode, "quick" | "advanced">;

const MODES: Array<{ id: ActiveMode; labelFr: string; labelEn: string; descFr: string; descEn: string }> = [
  {
    id: "quick",
    labelFr: "Rapide",
    labelEn: "Quick",
    descFr: "1 processus, résultats instantanés",
    descEn: "1 process, instant results",
  },
  {
    id: "advanced",
    labelFr: "Avancé",
    labelEn: "Advanced",
    descFr: "Multi-processus, décomposition des coûts",
    descEn: "Multi-process, cost breakdown",
  },
];

export default function SimulatorShell({ locale }: ToolComponentProps) {
  const [mode, setMode] = useState<ActiveMode>("quick");
  const isFr = locale === "fr";

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <div className="flex flex-col sm:flex-row gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            data-testid={`mode-${m.id}`}
            type="button"
            onClick={() => setMode(m.id)}
            className={[
              "flex-1 rounded-xl border-2 px-4 py-3 text-left transition-all",
              mode === m.id
                ? "border-forest bg-forest/5 shadow-sm"
                : "border-forest-dark/15 bg-white hover:border-forest-dark/30",
            ].join(" ")}
          >
            <p className={`font-heading font-bold text-sm ${mode === m.id ? "text-forest" : "text-forest-dark"}`}>
              {isFr ? m.labelFr : m.labelEn}
            </p>
            <p className="text-xs text-forest-dark/50 mt-0.5">
              {isFr ? m.descFr : m.descEn}
            </p>
          </button>
        ))}
      </div>

      {/* Active simulator */}
      {mode === "quick" && <QuickSimulator locale={locale} />}
      {mode === "advanced" && <AdvancedSimulator locale={locale} />}
    </div>
  );
}
