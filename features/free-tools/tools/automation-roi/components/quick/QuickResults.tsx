"use client";

import { useState } from "react";
import MetricCard from "../shared/MetricCard";
import QuickCharts from "./QuickCharts";
import SimulationCTA from "../shared/SimulationCTA";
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
  if (y === 0) return locale === "fr" ? `${m} mois` : `${m} mo.`;
  if (m === 0) return locale === "fr" ? `${y} an(s)` : `${y} yr(s)`;
  return locale === "fr" ? `${y}a ${m}m` : `${y}yr ${m}mo`;
}

const EXPLANATIONS = {
  fr: {
    roiFinancial: "Part du temps libéré qui se traduit réellement en euros économisés sur votre masse salariale ou vos prestataires. Calculé sur la base de votre taux de réalisation financière.",
    roiEconomic: "Valeur totale de la capacité de travail récupérée — comme si les heures libérées étaient entièrement réinvesties. Représente le potentiel maximum si les équipes sont réaffectées à des tâches à valeur ajoutée.",
    payback: "Nombre de mois avant que les économies cumulées remboursent l'investissement initial. En dessous de 12 mois = excellent. 12-24 mois = correct. Au-delà = projet à rentabilité longue.",
    npv: "Valeur actualisée nette : la somme de tous vos flux financiers futurs ramenée à aujourd'hui, en tenant compte de l'érosion monétaire. Un NPV positif signifie que le projet crée de la valeur.",
    tco: "Coût total de possession = mise en place + coûts de fonctionnement cumulés sur tout l'horizon d'analyse.",
    irr: "Taux de rendement interne : le taux d'intérêt annuel équivalent que vous 'gagnez' sur votre investissement. À comparer avec votre taux d'actualisation : si TRI > taux d'actualisation, le projet est rentable.",
    hours: "Heures de travail répétitif récupérées chaque année, nettes de la supervision résiduelle. Exprimées aussi en équivalents temps plein (ETP) pour faciliter la visualisation RH.",
    annualCost: "Coût annuel actuel du processus manuel, calculé sur la base de votre coût horaire chargé, du nombre de collaborateurs et de leurs heures de travail répétitif.",
  },
  en: {
    roiFinancial: "The portion of freed-up time that translates into actual savings on payroll or external contractors. Calculated based on your financial realization rate.",
    roiEconomic: "Total value of recovered work capacity — as if freed hours were fully reinvested. Represents maximum potential if teams are reassigned to higher-value tasks.",
    payback: "Months until cumulative savings repay the initial investment. Under 12 months = excellent. 12–24 months = acceptable. Beyond = long-horizon project.",
    npv: "Net Present Value: the sum of all future financial flows discounted to today's value. A positive NPV means the project creates real value accounting for the time value of money.",
    tco: "Total Cost of Ownership = setup cost + cumulative operating costs over the full analysis horizon.",
    irr: "Internal Rate of Return: the annual interest rate equivalent you 'earn' on this investment. Compare to your discount rate: if IRR > discount rate, the project is financially sound.",
    hours: "Annual repetitive work hours recovered, net of residual supervision. Also expressed as Full-Time Equivalents (FTE) for HR planning.",
    annualCost: "Current annual cost of the manual process, based on your loaded hourly rate, number of employees and their repetitive work hours.",
  },
};

function InfoTooltip({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ml-1 text-forest-dark/30 hover:text-forest-dark/60 transition-colors text-xs"
        aria-label="Explication"
      >
        ⓘ
      </button>
      {open && (
        <span className="absolute z-10 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-forest-dark text-ivory text-xs rounded-lg px-3 py-2 shadow-xl leading-relaxed">
          {text}
          <button
            onClick={() => setOpen(false)}
            className="block mt-1 text-ivory/50 hover:text-ivory text-xs"
          >
            ✕ fermer
          </button>
        </span>
      )}
    </span>
  );
}

export default function QuickResults({ result, locale }: Props) {
  const { metrics, benefits, baseline, currency, input } = result;
  const fmt = (v: number) => formatCurrency(v, currency, locale);
  const fmtC = (v: number) => formatCurrency(v, currency, locale, true);
  const ex = EXPLANATIONS[locale];

  const payback = metrics.paybackMonths;
  const roiF = metrics.roiFinancial;
  const roiE = metrics.roiEconomic;

  const paybackHighlight = payback.status === "not_reached" ? "warning" :
    payback.value <= 12 ? "positive" : payback.value <= 24 ? "neutral" : "warning";

  const roiHighlight = (v: number) => v > 100 ? "positive" : v > 0 ? "neutral" : "negative";

  return (
    <div className="space-y-6">
      {/* Primary KPIs */}
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          label={locale === "fr" ? "ROI Financier" : "Financial ROI"}
          value={roiF.status === "valid" ? `${Math.round(roiF.value)}%` : "—"}
          sub={locale === "fr" ? "Économies réelles" : "Real cash savings"}
          highlight={roiF.status === "valid" ? roiHighlight(roiF.value) : "neutral"}
          size="lg"
          tooltip={ex.roiFinancial}
        />
        <MetricCard
          label={locale === "fr" ? "ROI Économique" : "Economic ROI"}
          value={roiE.status === "valid" ? `${Math.round(roiE.value)}%` : "—"}
          sub={locale === "fr" ? "Capacité libérée" : "Freed capacity"}
          highlight={roiE.status === "valid" ? roiHighlight(roiE.value) : "neutral"}
          size="lg"
          tooltip={ex.roiEconomic}
        />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="relative">
          <MetricCard
            label={locale === "fr" ? "Délai de rentabilité" : "Payback period"}
            value={payback.status === "valid" ? fmtMonths(payback.value, locale) : locale === "fr" ? "Non atteint" : "Not reached"}
            highlight={paybackHighlight}
            tooltip={ex.payback}
          />
        </div>
        <MetricCard
          label={locale === "fr" ? `Valeur nette (${input.horizon} mois)` : `Net value (${input.horizon} mo.)`}
          value={fmtC(metrics.netBenefitFinancial)}
          highlight={metrics.netBenefitFinancial >= 0 ? "positive" : "negative"}
          tooltip={ex.npv}
        />
        <MetricCard
          label="NPV"
          value={fmtC(metrics.npvFinancial)}
          sub={`${input.discountRate}% ${locale === "fr" ? "taux" : "rate"}`}
          highlight={metrics.npvFinancial >= 0 ? "positive" : "negative"}
          tooltip={ex.npv}
        />
        <MetricCard
          label={locale === "fr" ? "TCO total" : "Total TCO"}
          value={fmtC(metrics.tco)}
          sub={locale === "fr" ? "Coût total possession" : "Total cost of ownership"}
          tooltip={ex.tco}
        />
        <MetricCard
          label={locale === "fr" ? "Coût annuel actuel" : "Current annual cost"}
          value={fmtC(baseline.annualCost)}
          tooltip={ex.annualCost}
        />
        <MetricCard
          label={locale === "fr" ? "Heures récupérées/an" : "Recovered hours/year"}
          value={`${formatNumber(benefits.recoverableHoursNet, locale)}h`}
          sub={`≈ ${benefits.fteEquivalent.toFixed(1)} ${locale === "fr" ? "ETP" : "FTE"}`}
          tooltip={ex.hours}
        />
      </div>

      {/* IRR */}
      {metrics.irrAnnual.status === "valid" && (
        <div className="bg-forest/5 border border-forest/15 rounded-lg px-4 py-3 flex items-center gap-3">
          <span className="text-xs font-semibold text-forest-dark/60 uppercase tracking-wide">
            {locale === "fr" ? "TRI" : "IRR"}
          </span>
          <span className="font-heading font-bold text-xl text-forest">
            {Math.round(metrics.irrAnnual.value)}%
          </span>
          <span className="text-xs text-forest-dark/40 flex-1">
            {locale === "fr" ? "taux de rendement interne annualisé" : "annualized internal rate of return"}
          </span>
          <InfoTooltip text={ex.irr} />
        </div>
      )}

      {/* Methodology note */}
      <div className="bg-amber-50 border border-amber-100 rounded-lg px-4 py-3">
        <p className="text-xs text-amber-800 leading-relaxed">
          {locale === "fr"
            ? `ROI Financier : ${input.financialRealizationRate}% du temps libéré est converti en économies réelles. ROI Économique : valeur pleine de la capacité récupérée. Ces projections sont indicatives.`
            : `Financial ROI: ${input.financialRealizationRate}% of freed time converted to actual savings. Economic ROI: full value of recovered capacity. Projections are indicative estimates.`}
        </p>
      </div>

      {/* Charts */}
      <QuickCharts result={result} locale={locale} />

      {/* CTA */}
      <SimulationCTA result={result} locale={locale} />
    </div>
  );
}
