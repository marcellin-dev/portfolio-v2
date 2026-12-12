"use client";

import Link from "next/link";
import type { SimulationResult } from "../../types";
import { formatCurrency } from "../../constants/currencies";

interface Props {
  result: SimulationResult;
  locale: "fr" | "en";
}

export default function SimulationCTA({ result, locale }: Props) {
  const { metrics, currency, input } = result;
  const isFr = locale === "fr";

  const roi = metrics.roiFinancial;
  const payback = metrics.paybackMonths;
  const npv = metrics.npvFinancial;

  const roiPositive = roi.status === "valid" && roi.value > 0;
  const paybackOk = payback.status === "valid" && payback.value <= 24;

  // Build a contextual headline from the actual numbers
  let headline = "";
  let subline = "";

  if (roiPositive && paybackOk) {
    const roiVal = Math.round(roi.value);
    const pbVal = payback.status === "valid" ? Math.round(payback.value) : null;
    if (isFr) {
      headline = `Votre simulation montre un ROI de ${roiVal}%${pbVal ? ` en ${pbVal} mois` : ""}.`;
      subline = "Passons ensemble de l'estimation au plan d'exécution concret.";
    } else {
      headline = `Your simulation shows ${roiVal}% ROI${pbVal ? ` in ${pbVal} months` : ""}.`;
      subline = "Let's turn this estimate into a concrete execution plan.";
    }
  } else if (roi.status === "valid" && roi.value <= 0) {
    if (isFr) {
      headline = "Ce ROI négatif mérite une analyse plus fine.";
      subline = "Quelques ajustements de périmètre peuvent transformer cette simulation. Parlons-en.";
    } else {
      headline = "This negative ROI deserves a closer look.";
      subline = "A few scope adjustments could flip this simulation. Let's talk.";
    }
  } else {
    if (isFr) {
      headline = "Envie de valider ces hypothèses avec un expert ?";
      subline = "Je peux vous aider à construire un business case solide pour votre projet d'automatisation.";
    } else {
      headline = "Want to validate these assumptions with an expert?";
      subline = "I can help you build a solid business case for your automation project.";
    }
  }

  // Show annual saving if available
  const annualSaving = metrics.totalFinancialBenefits > 0
    ? formatCurrency(metrics.totalFinancialBenefits / (input.horizon / 12), currency, locale, true)
    : null;

  return (
    <div className="bg-forest-dark text-ivory rounded-2xl px-6 py-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
      <div className="flex-1">
        <p className="font-heading font-bold text-base mb-1">{headline}</p>
        <p className="text-xs text-ivory/70 leading-relaxed">{subline}</p>
        {annualSaving && (
          <p className="text-xs text-terracotta font-semibold mt-2">
            {isFr
              ? `Économie annuelle estimée : ${annualSaving}`
              : `Estimated annual savings: ${annualSaving}`}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2 shrink-0">
        <Link
          href={`/${locale}/contact`}
          className="inline-flex items-center justify-center gap-2 bg-terracotta text-ivory text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-terracotta/90 transition-colors whitespace-nowrap"
        >
          {isFr ? "Discutons de ce projet →" : "Let's discuss this →"}
        </Link>
        <p className="text-[10px] text-ivory/40 text-center">
          {isFr ? "Sans inscription. Sans engagement." : "No sign-up. No commitment."}
        </p>
      </div>
    </div>
  );
}
