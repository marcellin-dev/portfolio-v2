"use client";

import type { CostBreakdown } from "../../types";
import { formatCurrency } from "../../constants/currencies";
import type { Currency } from "../../types";

interface Props {
  value: CostBreakdown;
  currency: Currency;
  monthlyRunCost: number;
  onChange: (v: CostBreakdown) => void;
  onRunCostChange: (v: number) => void;
  locale: "fr" | "en";
}

const FIELD = "w-full border border-forest-dark/20 rounded-md px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 bg-white";
const LABEL = "block text-xs font-semibold text-forest-dark/55 uppercase tracking-wide mb-1";

function computeTotal(c: CostBreakdown): number {
  const base = c.licenseCost + c.developmentCost + c.infrastructureCost + c.trainingCost + c.changeManagementCost;
  return base * (1 + c.contingencyPercent / 100);
}

export default function CostBreakdownForm({ value, currency, monthlyRunCost, onChange, onRunCostChange, locale }: Props) {
  const isFr = locale === "fr";
  const set = <K extends keyof CostBreakdown>(k: K, v: CostBreakdown[K]) =>
    onChange({ ...value, [k]: v });

  const num = (k: keyof CostBreakdown) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const n = parseFloat(e.target.value);
    if (!isNaN(n)) set(k, n as CostBreakdown[typeof k]);
  };

  const total = computeTotal(value);

  const rows: Array<{ key: keyof CostBreakdown; labelFr: string; labelEn: string }> = [
    { key: "licenseCost",          labelFr: "Licences / SaaS",          labelEn: "Licenses / SaaS" },
    { key: "developmentCost",      labelFr: "Développement",             labelEn: "Development" },
    { key: "infrastructureCost",   labelFr: "Infrastructure",            labelEn: "Infrastructure" },
    { key: "trainingCost",         labelFr: "Formation",                 labelEn: "Training" },
    { key: "changeManagementCost", labelFr: "Conduite du changement",    labelEn: "Change management" },
  ];

  return (
    <div className="space-y-3">
      <p className="text-xs font-bold text-forest-dark/40 uppercase tracking-widest mb-2">
        {isFr ? "Décomposition des coûts" : "Cost breakdown"}
      </p>

      <div className="space-y-2">
        {rows.map(({ key, labelFr, labelEn }) => (
          <div key={key} className="flex items-center gap-2">
            <span className="text-xs text-forest-dark/60 w-40 shrink-0">
              {isFr ? labelFr : labelEn}
            </span>
            <input
              type="number" min={0} step={500}
              value={value[key] as number}
              onChange={num(key)}
              className={FIELD}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-1 border-t border-forest-dark/10">
        <span className="text-xs text-forest-dark/60 w-40 shrink-0">
          {isFr ? "Contingence (%)" : "Contingency (%)"}
        </span>
        <input
          type="number" min={0} max={50} step={5}
          value={value.contingencyPercent}
          onChange={num("contingencyPercent")}
          className="w-20 border border-forest-dark/20 rounded-md px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 bg-white"
        />
      </div>

      <div className="bg-forest/5 border border-forest/15 rounded-lg px-3 py-2 flex justify-between items-center">
        <span className="text-xs font-semibold text-forest-dark/60">
          {isFr ? "Total investissement" : "Total investment"}
        </span>
        <span className="font-heading font-bold text-base text-forest">
          {formatCurrency(total, currency, locale, true)}
        </span>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <span className="text-xs text-forest-dark/60 w-40 shrink-0">
          {isFr ? "Coût mensuel fonct." : "Monthly run cost"}
        </span>
        <input
          type="number" min={0} step={50}
          value={monthlyRunCost}
          onChange={(e) => { const n = parseFloat(e.target.value); if (!isNaN(n)) onRunCostChange(n); }}
          className={FIELD}
        />
      </div>
    </div>
  );
}
