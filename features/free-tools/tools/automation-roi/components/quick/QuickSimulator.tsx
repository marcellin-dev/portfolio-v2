"use client";

import { useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import QuickForm from "./QuickForm";
import QuickResults from "./QuickResults";
import TemplatesPanel from "../shared/TemplatesPanel";
import InactionPanel from "../shared/InactionPanel";
import ComparatorPanel from "../shared/ComparatorPanel";
import ActionBar from "../shared/ActionBar";
import { QUICK_MODE_DEFAULTS } from "../../constants/defaults";
import { runSimulation } from "../../domain/simulation-engine";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useToolAnalytics } from "../../hooks/useToolAnalytics";
import type { QuickModeInput } from "../../types";
import type { ToolComponentProps } from "@/features/free-tools/types";

function decodeState(encoded: string): QuickModeInput | null {
  try {
    const parsed = JSON.parse(atob(encoded));
    if (parsed && typeof parsed === "object" && "employeeCount" in parsed) {
      return parsed as QuickModeInput;
    }
    return null;
  } catch {
    return null;
  }
}

export default function QuickSimulator({ locale }: ToolComponentProps) {
  const [input, setInput] = useLocalStorage<QuickModeInput>(
    "roi-quick-input-v1",
    QUICK_MODE_DEFAULTS
  );

  const searchParams = useSearchParams();

  // Restore from shared URL param
  useEffect(() => {
    const encoded = searchParams.get("s");
    if (encoded) {
      const decoded = decodeState(encoded);
      if (decoded) setInput(decoded);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const result = useMemo(() => runSimulation(input), [input]);
  useToolAnalytics({ mode: "quick", locale, input, result });

  return (
    <div className="w-full space-y-6">
      {/* Templates strip */}
      <TemplatesPanel onApply={setInput} locale={locale} />

      {/* Action bar */}
      <ActionBar input={input} locale={locale} />

      {/* Two-column layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-[42%] lg:shrink-0">
          <div className="bg-white rounded-2xl border border-forest-dark/10 p-5 lg:sticky lg:top-6">
            <p className="font-heading font-bold text-base text-forest-dark mb-4 pb-3 border-b border-forest-dark/8">
              {locale === "fr" ? "Vos paramètres" : "Your parameters"}
            </p>
            <QuickForm value={input} onChange={setInput} locale={locale} />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="bg-ivory/60 rounded-2xl border border-forest-dark/8 p-5">
            <p className="font-heading font-bold text-base text-forest-dark mb-4 pb-3 border-b border-forest-dark/8">
              {locale === "fr" ? "Résultats de la simulation" : "Simulation results"}
            </p>
            <QuickResults result={result} locale={locale} />
          </div>
        </div>
      </div>

      {/* Post-simulation panels */}
      <InactionPanel result={result} locale={locale} />
      <ComparatorPanel result={result} locale={locale} />
    </div>
  );
}
