"use client";

import { useState } from "react";
import type { AdvancedModeInput } from "../../types";
import { CURRENCIES } from "../../constants/currencies";
import { ADVANCED_MODE_DEFAULTS } from "../../constants/defaults";
import { newProcess } from "../../domain/process/multi-process";
import ProcessCard from "./ProcessCard";
import CostBreakdownForm from "./CostBreakdownForm";

interface Props {
  value: AdvancedModeInput;
  onChange: (v: AdvancedModeInput) => void;
  locale: "fr" | "en";
}

const FIELD = "w-full border border-forest-dark/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 bg-white";
const LABEL = "block text-xs font-semibold text-forest-dark/60 uppercase tracking-wide mb-1";

export default function AdvancedForm({ value, onChange, locale }: Props) {
  const isFr = locale === "fr";
  const [showFinancial, setShowFinancial] = useState(false);

  const setProcesses = (processes: AdvancedModeInput["processes"]) =>
    onChange({ ...value, processes });

  const updateProcess = (i: number, p: AdvancedModeInput["processes"][number]) => {
    const next = [...value.processes];
    next[i] = p;
    setProcesses(next);
  };

  const removeProcess = (i: number) =>
    setProcesses(value.processes.filter((_, idx) => idx !== i));

  const addProcess = () =>
    setProcesses([...value.processes, newProcess()]);

  return (
    <div className="space-y-5">
      {/* Processes */}
      <section>
        <p className="text-xs font-bold text-forest-dark/40 uppercase tracking-widest mb-3">
          {isFr ? "Processus à automatiser" : "Processes to automate"}
        </p>
        <div className="space-y-3">
          {value.processes.map((p, i) => (
            <ProcessCard
              key={p.id}
              process={p}
              index={i}
              canRemove={value.processes.length > 1}
              onChange={(updated) => updateProcess(i, updated)}
              onRemove={() => removeProcess(i)}
              locale={locale}
            />
          ))}
        </div>
        {value.processes.length < 8 && (
          <button
            type="button"
            onClick={addProcess}
            className="mt-3 w-full border-2 border-dashed border-forest-dark/20 rounded-xl py-2.5 text-sm text-forest-dark/50 hover:border-forest hover:text-forest transition-colors"
          >
            + {isFr ? "Ajouter un processus" : "Add a process"}
          </button>
        )}
      </section>

      {/* Cost breakdown */}
      <section className="bg-forest-dark/3 rounded-xl p-4 border border-forest-dark/10">
        <CostBreakdownForm
          value={value.costs}
          currency={value.currency}
          monthlyRunCost={value.monthlyRunCost}
          onChange={(costs) => onChange({ ...value, costs })}
          onRunCostChange={(monthlyRunCost) => onChange({ ...value, monthlyRunCost })}
          locale={locale}
        />
      </section>

      {/* Currency */}
      <div>
        <label className={LABEL}>{isFr ? "Devise" : "Currency"}</label>
        <select
          value={value.currency}
          onChange={(e) => onChange({ ...value, currency: e.target.value as AdvancedModeInput["currency"] })}
          className={FIELD}
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} — {c.name[locale]}
            </option>
          ))}
        </select>
      </div>

      {/* Financial hypotheses toggle */}
      <button
        type="button"
        onClick={() => setShowFinancial((v) => !v)}
        className="text-xs text-forest-dark/50 hover:text-forest flex items-center gap-1 transition-colors"
      >
        <span>{showFinancial ? "▾" : "▸"}</span>
        {isFr ? "Hypothèses financières avancées" : "Advanced financial hypotheses"}
      </button>

      {showFinancial && (
        <section className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <label className={LABEL}>{isFr ? "Horizon (mois)" : "Horizon (months)"}</label>
            <select
              value={value.horizon}
              onChange={(e) => onChange({ ...value, horizon: parseInt(e.target.value) as AdvancedModeInput["horizon"] })}
              className={FIELD}
            >
              {[12, 24, 36, 48, 60].map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>
          <div>
            <label className={LABEL}>{isFr ? "Taux actualisation (%/an)" : "Discount rate (%/yr)"}</label>
            <input
              type="number" min={0} max={50} step={0.5}
              value={value.discountRate}
              onChange={(e) => { const n = parseFloat(e.target.value); if (!isNaN(n)) onChange({ ...value, discountRate: n }); }}
              className={FIELD}
            />
          </div>
          <div className="col-span-2">
            <label className={LABEL}>
              {isFr ? "Taux de réalisation financière (%)" : "Financial realization rate (%)"}
              {" — "}
              <span className="text-forest font-bold">{value.financialRealizationRate}%</span>
            </label>
            <input
              type="range" min={0} max={100} step={5}
              value={value.financialRealizationRate}
              onChange={(e) => onChange({ ...value, financialRealizationRate: parseInt(e.target.value) })}
              className="w-full accent-forest"
            />
          </div>
        </section>
      )}

      {/* Reset */}
      <button
        type="button"
        onClick={() => onChange(ADVANCED_MODE_DEFAULTS)}
        className="text-xs text-forest-dark/40 hover:text-forest-dark transition-colors"
      >
        ↺ {isFr ? "Réinitialiser" : "Reset"}
      </button>
    </div>
  );
}
