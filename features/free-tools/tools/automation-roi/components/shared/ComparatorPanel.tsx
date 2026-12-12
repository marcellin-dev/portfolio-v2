"use client";

import type { SimulationResult } from "../../types";
import { formatCurrency } from "../../constants/currencies";
import { ANNUAL_WORKING_HOURS } from "../../constants/defaults";

interface Props {
  result: SimulationResult;
  locale: "fr" | "en";
}

export default function ComparatorPanel({ result, locale }: Props) {
  const { metrics, benefits, baseline, currency, input } = result;
  const isFr = locale === "fr";
  const fmtC = (v: number) => formatCurrency(v, currency, locale, true);
  const horizonYears = input.horizon / 12;

  // ── Option A: Status quo (do nothing) ─────────────────────────────────────
  const statusQuoTotalCost = baseline.annualCost * horizonYears;
  const statusQuoNetPosition = -statusQuoTotalCost;

  // ── Option B: Hire staff to absorb the same load ───────────────────────────
  // FTE needed × annual loaded cost = annual salary cost
  const annualHireCost = benefits.fteEquivalent * input.loadedHourlyCost * ANNUAL_WORKING_HOURS;
  // Ongoing process cost continues at reduced rate (remaining manual work)
  const remainingManualCost = baseline.annualCost * (1 - input.automatablePercent / 100);
  const hireTotalCost = (annualHireCost + remainingManualCost) * horizonYears;
  const hireNetPosition = -hireTotalCost;

  // ── Option C: Automate (from simulation) ──────────────────────────────────
  const autoTotalCost = metrics.tco;
  const autoTotalBenefit = metrics.totalFinancialBenefits;
  const autoNetPosition = autoTotalBenefit - autoTotalCost;

  // Rank by net position
  const options = [
    {
      id: "statusquo",
      icon: "⏸",
      label: isFr ? "Statu quo" : "Status quo",
      sub: isFr ? "Continuer manuellement" : "Keep manual process",
      totalCost: statusQuoTotalCost,
      netPosition: statusQuoNetPosition,
      badge: null as string | null,
    },
    {
      id: "hire",
      icon: "👤",
      label: isFr ? "Recruter" : "Hire staff",
      sub: isFr ? `${benefits.fteEquivalent.toFixed(1)} ETP supplémentaire(s)` : `${benefits.fteEquivalent.toFixed(1)} additional FTE`,
      totalCost: hireTotalCost,
      netPosition: hireNetPosition,
      badge: null as string | null,
    },
    {
      id: "automate",
      icon: "⚡",
      label: isFr ? "Automatiser" : "Automate",
      sub: isFr ? "TCO + économies sur l'horizon" : "TCO + savings over horizon",
      totalCost: autoTotalCost,
      netPosition: autoNetPosition,
      badge: autoNetPosition > 0 ? (isFr ? "Recommandé" : "Recommended") : null,
    },
  ].sort((a, b) => b.netPosition - a.netPosition);

  const best = options[0];

  return (
    <div className="bg-white border border-forest-dark/10 rounded-2xl px-5 py-4 space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">⚖️</span>
        <div>
          <p className="font-heading font-bold text-sm text-forest-dark">
            {isFr ? "Comparateur de solutions" : "Solutions comparator"}
          </p>
          <p className="text-xs text-forest-dark/50">
            {isFr
              ? `Analyse sur ${input.horizon} mois — même problème, 3 approches`
              : `${input.horizon}-month analysis — same problem, 3 approaches`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {options.map((opt) => {
          const isBest = opt.id === best.id;
          return (
            <div
              key={opt.id}
              className={[
                "rounded-xl border-2 px-4 py-3 relative",
                isBest
                  ? "border-forest bg-forest/5"
                  : "border-forest-dark/10 bg-gray-50/50",
              ].join(" ")}
            >
              {opt.badge && (
                <span className="absolute -top-2.5 left-3 bg-forest text-ivory text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {opt.badge}
                </span>
              )}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{opt.icon}</span>
                <div>
                  <p className="font-heading font-bold text-sm text-forest-dark">{opt.label}</p>
                  <p className="text-[10px] text-forest-dark/40">{opt.sub}</p>
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-forest-dark/50">{isFr ? "Coût total" : "Total cost"}</span>
                  <span className="font-semibold text-forest-dark">{fmtC(opt.totalCost)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-forest-dark/50">{isFr ? "Position nette" : "Net position"}</span>
                  <span className={`font-bold ${opt.netPosition >= 0 ? "text-green-600" : "text-red-500"}`}>
                    {opt.netPosition >= 0 ? "+" : ""}{fmtC(opt.netPosition)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-forest-dark/30 italic">
        {isFr
          ? "Comparaison indicative. Les coûts de recrutement incluent le coût chargé des ETP nécessaires pour absorber la charge automatisable."
          : "Indicative comparison. Hire costs include loaded cost of FTEs needed to absorb the automatable workload."}
      </p>
    </div>
  );
}
