"use client";

import type { SimulationResult } from "../../types";
import { formatCurrency } from "../../constants/currencies";

interface Props {
  result: SimulationResult;
  locale: "fr" | "en";
}

const DELAY_MONTHS = [1, 3, 6, 12] as const;

export default function InactionPanel({ result, locale }: Props) {
  const { metrics, benefits, currency } = result;
  const isFr = locale === "fr";

  // Monthly financial value that could be generated but isn't
  const monthlyValue = benefits.financialSavings / 12;

  if (monthlyValue <= 0) return null;

  const fmtC = (v: number) => formatCurrency(v, currency, locale, true);

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-lg">⏳</span>
        <div>
          <p className="font-heading font-bold text-sm text-amber-900">
            {isFr ? "Coût de l'inaction" : "Cost of inaction"}
          </p>
          <p className="text-xs text-amber-700">
            {isFr
              ? "Chaque mois de retard représente une valeur non créée."
              : "Every month of delay represents value not created."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {DELAY_MONTHS.map((m) => {
          const lost = monthlyValue * m;
          const opportunityNPV = metrics.npvFinancial > 0
            ? metrics.npvFinancial * (1 - Math.pow(0.995, m)) // approx: each delayed month erodes NPV
            : 0;
          return (
            <div key={m} className="bg-white/70 rounded-xl px-3 py-2.5 text-center border border-amber-100">
              <p className="text-[10px] font-semibold text-amber-700 uppercase tracking-wide mb-0.5">
                {isFr ? `Retard ${m} mois` : `${m}-month delay`}
              </p>
              <p className="font-heading font-bold text-base text-amber-800">
                {fmtC(lost)}
              </p>
              <p className="text-[10px] text-amber-600 mt-0.5">
                {isFr ? "valeur non générée" : "value not created"}
              </p>
              {opportunityNPV > 0 && (
                <p className="text-[10px] text-amber-500 mt-0.5">
                  NPV ↓ {fmtC(opportunityNPV)}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-amber-600 italic">
        {isFr
          ? `Basé sur ${fmtC(monthlyValue * 12)}/an de valeur financière estimée (taux de réalisation ${result.input.financialRealizationRate}%).`
          : `Based on estimated ${fmtC(monthlyValue * 12)}/yr financial value (${result.input.financialRealizationRate}% realization rate).`}
      </p>
    </div>
  );
}
