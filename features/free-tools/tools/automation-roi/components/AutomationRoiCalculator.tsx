"use client";

import { useState } from "react";
import type { RoiInput, RoiResult } from "../schemas";
import { RoiInputSchema } from "../schemas";
import { computeRoiResult } from "../domain/calculator";
import RoiForm from "./RoiForm";
import RoiResults from "./RoiResults";
import type { ToolComponentProps } from "@/features/free-tools/types";

type Step = "form" | "results";

export default function AutomationRoiCalculator({ locale }: ToolComponentProps) {
  const [step, setStep] = useState<Step>("form");
  const [result, setResult] = useState<RoiResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleCompute(raw: RoiInput) {
    setError(null);
    const parsed = RoiInputSchema.safeParse(raw);
    if (!parsed.success) {
      setError(
        locale === "fr"
          ? "Certaines valeurs semblent incorrectes. Vérifiez les champs."
          : "Some values appear incorrect. Please review the fields."
      );
      return;
    }
    setResult(computeRoiResult(parsed.data));
    setStep("results");
  }

  return (
    <div className="space-y-6">
      {step === "results" && result ? (
        <>
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-semibold text-lg text-forest-dark">
              {locale === "fr" ? "Résultats de votre simulation" : "Your simulation results"}
            </h2>
            <button
              onClick={() => setStep("form")}
              className="text-sm text-forest-dark/60 hover:text-forest underline underline-offset-2 transition-colors"
            >
              {locale === "fr" ? "← Modifier les paramètres" : "← Edit parameters"}
            </button>
          </div>
          <RoiResults result={result} locale={locale} />
        </>
      ) : (
        <>
          {error && (
            <div className="rounded-lg bg-terracotta/10 border border-terracotta/20 text-terracotta-dark text-sm px-4 py-3">
              {error}
            </div>
          )}
          <RoiForm onCompute={handleCompute} locale={locale} />
        </>
      )}
    </div>
  );
}
