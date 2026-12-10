"use client";

import { useMemo } from "react";
import QuickForm from "./QuickForm";
import QuickResults from "./QuickResults";
import { QUICK_MODE_DEFAULTS } from "../../constants/defaults";
import { runSimulation } from "../../domain/simulation-engine";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useToolAnalytics } from "../../hooks/useToolAnalytics";
import type { QuickModeInput } from "../../types";
import type { ToolComponentProps } from "@/features/free-tools/types";

export default function QuickSimulator({ locale }: ToolComponentProps) {
  const [input, setInput] = useLocalStorage<QuickModeInput>(
    "roi-quick-input-v1",
    QUICK_MODE_DEFAULTS
  );

  const result = useMemo(() => runSimulation(input), [input]);

  useToolAnalytics({ mode: "quick", locale, input, result });

  return (
    <div className="w-full">
      {/* Layout: stacked on mobile, side-by-side on lg+ */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Form panel */}
        <div className="lg:w-[42%] lg:shrink-0">
          <div className="bg-white rounded-2xl border border-forest-dark/10 p-5 lg:sticky lg:top-6">
            <p className="font-heading font-bold text-base text-forest-dark mb-4 pb-3 border-b border-forest-dark/8">
              {locale === "fr" ? "Vos paramètres" : "Your parameters"}
            </p>
            <QuickForm value={input} onChange={setInput} locale={locale} />
          </div>
        </div>

        {/* Results panel */}
        <div className="flex-1 min-w-0">
          <div className="bg-ivory/60 rounded-2xl border border-forest-dark/8 p-5">
            <p className="font-heading font-bold text-base text-forest-dark mb-4 pb-3 border-b border-forest-dark/8">
              {locale === "fr" ? "Résultats de la simulation" : "Simulation results"}
            </p>
            <QuickResults result={result} locale={locale} />
          </div>
        </div>
      </div>
    </div>
  );
}
