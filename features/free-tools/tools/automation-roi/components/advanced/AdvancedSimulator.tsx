"use client";

import { useMemo } from "react";
import AdvancedForm from "./AdvancedForm";
import QuickResults from "../quick/QuickResults";
import { ADVANCED_MODE_DEFAULTS } from "../../constants/defaults";
import { aggregateProcesses } from "../../domain/process/multi-process";
import { runSimulation } from "../../domain/simulation-engine";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useToolAnalytics } from "../../hooks/useToolAnalytics";
import type { AdvancedModeInput } from "../../types";

interface Props {
  locale: "fr" | "en";
}

export default function AdvancedSimulator({ locale }: Props) {
  const [input, setInput] = useLocalStorage<AdvancedModeInput>(
    "roi-advanced-input-v1",
    ADVANCED_MODE_DEFAULTS
  );

  const result = useMemo(() => {
    const aggregated = aggregateProcesses(input);
    const r = runSimulation(aggregated);
    return { ...r, mode: "advanced" as const };
  }, [input]);

  useToolAnalytics({ mode: "advanced", locale, input, result });

  return (
    <div className="w-full">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-[46%] lg:shrink-0">
          <div className="bg-white rounded-2xl border border-forest-dark/10 p-5 lg:sticky lg:top-6">
            <p className="font-heading font-bold text-base text-forest-dark mb-4 pb-3 border-b border-forest-dark/8">
              {locale === "fr" ? "Configuration avancée" : "Advanced configuration"}
            </p>
            <AdvancedForm value={input} onChange={setInput} locale={locale} />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="bg-ivory/60 rounded-2xl border border-forest-dark/8 p-5">
            <p className="font-heading font-bold text-base text-forest-dark mb-4 pb-3 border-b border-forest-dark/8">
              {locale === "fr" ? "Résultats consolidés" : "Consolidated results"}
            </p>
            <div className="text-xs text-forest-dark/40 mb-4 bg-forest/5 rounded-lg px-3 py-2">
              {locale === "fr"
                ? `${input.processes.length} processus agrégés — résultat financier consolidé`
                : `${input.processes.length} aggregated processes — consolidated financial result`}
            </div>
            <QuickResults result={result} locale={locale} />
          </div>
        </div>
      </div>
    </div>
  );
}
