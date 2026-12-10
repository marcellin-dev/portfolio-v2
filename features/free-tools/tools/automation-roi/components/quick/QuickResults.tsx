"use client";

import MetricCard from "../shared/MetricCard";
import QuickCharts from "./QuickCharts";
import type { SimulationResult } from "../../types";
import { formatCurrency, formatNumber } from "../../constants/currencies";

interface Props {
  result: SimulationResult;
  locale: "fr" | "en";
}

function fmtMonths(v: number, locale: "fr" | "en"): string {
  if (v < 1) return locale === "fr" ? "< 1 mois" : "< 1 month";
  const y = Math.floor(v / 12);
  const m = Math.round(v % 12);
  if (y === 0) return `${m} ${locale === "fr" ? "mois" : "mo."}`;
  if (m === 0) return `${y} ${locale === "fr" ? "an(s)" : "yr(s)"}`;
  return `${y}a ${m}m`;
}

export default function QuickResults({ result, locale }: Props) {
  const { metrics, benefits, baseline, currency, input } = result;
  const fmt = (v: number) => formatCurrency(v, currency, locale);
  const fmtC = (v: number) => formatCurrency(v, currency, locale, true);

  const payback = metrics.paybackMonths;
  const roiF = metrics.roiFinancial;
  const roiE = metrics.roiEconomic;

  const paybackHighlight = payback.status === "not_reached" ? "warning" :
    payback.value <= 12 ? "positive" : payback.value <= 24 ? "neutral" : "warning";

  const roiHighlight = (v: number) => v > 100 ? "positive" : v > 0 ? "neutral" : "negative";

  return (
    <div className="space-y-6">
      {/* Main KPIs */}
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          label={locale === "fr" ? "ROI Financier" : "Financial ROI"}
          value={roiF.status === "valid" ? `${Math.round(roiF.value)}%` : "—"}
          sub={locale === "fr" ? "Économies réelles" : "Real cash savings"}
          highlight={roiF.status === "valid" ? roiHighlight(roiF.value) : "neutral"}
          size="lg"
          tooltip={locale === "fr" ? "Basé uniquement sur les économies de trésorerie effectives" : "Based only on actual cash savings"}
        />
        <MetricCard
          label={locale === "fr" ? "ROI Économique" : "Economic ROI"}
          value={roiE.status === "valid" ? `${Math.round(roiE.value)}%` : "—"}
          sub={locale === "fr" ? "Valeur capacité libérée" : "Freed capacity value"}
          highlight={roiE.status === "valid" ? roiHighlight(roiE.value) : "neutral"}
          size="lg"
          tooltip={locale === "fr" ? "Inclut la valeur économique du temps récupéré même si non réaffecté" : "Includes economic value of recovered time even if not reassigned"}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <MetricCard
          label={locale === "fr" ? "Délai de rentabilité" : "Payback period"}
          value={payback.status === "valid" ? fmtMonths(payback.value, locale) : locale === "fr" ? "Non atteint" : "Not reached"}
          highlight={paybackHighlight}
        />
        <MetricCard
          label={locale === "fr" ? `Valeur nette (${input.horizon} mois)` : `Net value (${input.horizon} mo.)`}
          value={fmtC(metrics.netBenefitFinancial)}
          highlight={metrics.netBenefitFinancial >= 0 ? "positive" : "negative"}
        />
        <MetricCard
          label="NPV"
          value={fmtC(metrics.npvFinancial)}
          sub={`${input.discountRate}% ${locale === "fr" ? "taux" : "rate"}`}
          highlight={metrics.npvFinancial >= 0 ? "positive" : "negative"}
        />
        <MetricCard
          label={locale === "fr" ? "TCO total" : "Total TCO"}
          value={fmtC(metrics.tco)}
          sub={locale === "fr" ? "Coût total possession" : "Total cost of ownership"}
        />
        <MetricCard
          label={locale === "fr" ? "Coût annuel actuel" : "Current annual cost"}
          value={fmtC(baseline.annualCost)}
        />
        <MetricCard
          label={locale === "fr" ? "Heures récupérées/an" : "Recovered hours/year"}
          value={`${formatNumber(benefits.recoverableHoursNet, locale)}h`}
          sub={`≈ ${benefits.fteEquivalent.toFixed(1)} ETP`}
        />
      </div>

      {/* IRR if available */}
      {metrics.irrAnnual.status === "valid" && (
        <div className="bg-forest/5 border border-forest/15 rounded-lg px-4 py-3">
          <span className="text-xs font-semibold text-forest-dark/60 uppercase tracking-wide">
            TRI / IRR
          </span>
          <span className="ml-3 font-heading font-bold text-xl text-forest">
            {Math.round(metrics.irrAnnual.value)}%
          </span>
          <span className="ml-2 text-xs text-forest-dark/40">
            {locale === "fr" ? "taux de rendement interne annualisé" : "annualized internal rate of return"}
          </span>
        </div>
      )}

      {/* Charts */}
      <QuickCharts result={result} locale={locale} />

      {/* Methodology note */}
      <div className="bg-amber-50 border border-amber-100 rounded-lg px-4 py-3">
        <p className="text-xs text-amber-800 leading-relaxed">
          {locale === "fr"
            ? `ROI Financier : ${input.financialRealizationRate}% du temps libéré est converti en économies réelles. ROI Économique : valeur pleine de la capacité récupérée. Ces projections sont des estimations indicatives basées sur vos hypothèses.`
            : `Financial ROI: ${input.financialRealizationRate}% of freed time converted to actual savings. Economic ROI: full value of recovered capacity. These projections are estimates based on your assumptions.`}
        </p>
      </div>
    </div>
  );
}
