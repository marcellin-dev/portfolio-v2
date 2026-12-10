"use client";

import type { RoiResult } from "../schemas";
import RoiCharts from "./RoiCharts";

interface Props {
  result: RoiResult;
  locale: "fr" | "en";
}

function fmt(value: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function fmtNum(value: number, decimals = 0) {
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: decimals,
  }).format(value);
}

function MetricCard({
  label,
  value,
  highlight,
  sub,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  sub?: string;
}) {
  return (
    <div
      className={`rounded-lg p-4 border ${
        highlight
          ? "border-forest bg-forest/5"
          : "border-forest-dark/15 bg-white"
      }`}
    >
      <p className="text-xs text-forest-dark/60 font-medium mb-1">{label}</p>
      <p
        className={`text-xl font-bold font-heading ${
          highlight ? "text-forest" : "text-forest-dark"
        }`}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-forest-dark/50 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function RoiResults({ result, locale }: Props) {
  const c = result.currency;
  const isFr = locale === "fr";

  const disclaimer = isFr
    ? "Les résultats sont basés sur vos estimations. La valeur du temps libéré n'est réalisée que si ces heures sont réaffectées à des activités productives. Ces chiffres ne constituent pas un engagement contractuel."
    : "Results are based on your estimates. The value of freed time is only realized if those hours are redeployed to productive activities. These figures are not a contractual commitment.";

  return (
    <div className="space-y-6">
      {/* Profitability banner */}
      <div
        className={`rounded-lg px-4 py-3 text-sm font-medium ${
          result.isProfitable
            ? "bg-forest/10 text-forest border border-forest/20"
            : "bg-terracotta/10 text-terracotta-dark border border-terracotta/20"
        }`}
      >
        {result.isProfitable
          ? isFr
            ? "✓ Le projet semble rentable sur 12 mois selon votre scénario réaliste."
            : "✓ The project appears profitable within 12 months in the realistic scenario."
          : isFr
          ? "⚠ Les coûts dépassent les bénéfices sur 12 mois. Revoyez les paramètres ou l'horizon d'évaluation."
          : "⚠ Costs exceed benefits over 12 months. Revisit parameters or the evaluation horizon."}
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <MetricCard
          label={isFr ? "Coût annuel tâches répétitives" : "Annual repetitive task cost"}
          value={fmt(result.annualRepetitiveCost, c)}
        />
        <MetricCard
          label={isFr ? "Heures récupérables / an" : "Recoverable hours / year"}
          value={`${fmtNum(result.recoverableHoursPerYear)} h`}
          sub={`≈ ${fmtNum(result.recoverableDaysPerYear, 1)} ${isFr ? "jours" : "days"}`}
        />
        <MetricCard
          label={isFr ? "Valeur brute du temps libéré" : "Gross value of freed time"}
          value={fmt(result.grossTimeValue, c)}
        />
        <MetricCard
          label={isFr ? "Gain net estimé (an 1)" : "Estimated net gain (year 1)"}
          value={fmt(result.netGainYear1, c)}
          highlight
        />
        <MetricCard
          label="ROI"
          value={`${fmtNum(result.roiPercent, 0)} %`}
          highlight={result.isProfitable}
        />
        <MetricCard
          label={isFr ? "Délai de récupération" : "Payback period"}
          value={
            result.paybackMonths
              ? `${result.paybackMonths} ${isFr ? "mois" : "months"}`
              : isFr
              ? "Non atteint"
              : "Not reached"
          }
        />
      </div>

      {/* Projections */}
      <div>
        <h3 className="text-sm font-semibold text-forest-dark/70 uppercase tracking-wide mb-3">
          {isFr ? "Projections (scénario réaliste)" : "Projections (realistic scenario)"}
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {result.projections.map((p) => (
            <div
              key={p.months}
              className="rounded-lg border border-forest-dark/15 bg-white p-3 text-center"
            >
              <p className="text-xs text-forest-dark/50 mb-1">
                {p.months} {isFr ? "mois" : "months"}
              </p>
              <p
                className={`text-base font-bold font-heading ${
                  p.cumulative >= 0 ? "text-forest" : "text-terracotta"
                }`}
              >
                {fmt(p.cumulative, c)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <RoiCharts result={result} locale={locale} />

      {/* Disclaimer */}
      <p className="text-xs text-forest-dark/40 leading-relaxed border-t border-forest-dark/10 pt-4">
        {disclaimer}
      </p>
    </div>
  );
}
