"use client";

import { useState } from "react";
import type { QuickModeInput } from "../../types";
import { CURRENCIES } from "../../constants/currencies";
import { QUICK_MODE_DEFAULTS } from "../../constants/defaults";

interface Props {
  value: QuickModeInput;
  onChange: (v: QuickModeInput) => void;
  locale: "fr" | "en";
}

const T = {
  fr: {
    baseline: "Situation actuelle",
    employees: "Collaborateurs concernés",
    dailyHours: "Heures/jour sur tâches répétitives",
    hourlyCost: "Coût horaire chargé",
    workingDays: "Jours travaillés / an",
    automation: "Automatisation",
    automatable: "Part automatisable (%)",
    investment: "Investissement",
    implCost: "Coût de mise en place",
    runCost: "Coût mensuel de fonctionnement",
    currency: "Devise",
    advanced: "Paramètres avancés",
    adoption: "Taux d'adoption prévu (%)",
    supervision: "Supervision résiduelle (%)",
    realization: "Taux de réalisation financière (%)",
    deployment: "Mois avant démarrage",
    horizon: "Horizon d'analyse (mois)",
    discount: "Taux d'actualisation (%/an)",
    reset: "Réinitialiser",
  },
  en: {
    baseline: "Current situation",
    employees: "Employees involved",
    dailyHours: "Daily hours on repetitive tasks",
    hourlyCost: "Loaded hourly cost",
    workingDays: "Working days / year",
    automation: "Automation",
    automatable: "Automatable portion (%)",
    investment: "Investment",
    implCost: "Implementation cost",
    runCost: "Monthly operating cost",
    currency: "Currency",
    advanced: "Advanced parameters",
    adoption: "Expected adoption rate (%)",
    supervision: "Residual supervision (%)",
    realization: "Financial realization rate (%)",
    deployment: "Months until deployment",
    horizon: "Analysis horizon (months)",
    discount: "Discount rate (%/year)",
    reset: "Reset",
  },
};

const FIELD = "w-full border border-forest-dark/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 bg-white";
const LABEL = "block text-xs font-semibold text-forest-dark/60 uppercase tracking-wide mb-1";
const SECTION = "text-xs font-bold text-forest-dark/40 uppercase tracking-widest mb-3 mt-2";

export default function QuickForm({ value, onChange, locale }: Props) {
  const t = T[locale];
  const [showAdvanced, setShowAdvanced] = useState(false);

  const set = <K extends keyof QuickModeInput>(key: K, v: QuickModeInput[K]) =>
    onChange({ ...value, [key]: v });

  const num = (key: keyof QuickModeInput) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const n = parseFloat(e.target.value);
    if (!isNaN(n)) set(key, n as QuickModeInput[typeof key]);
  };

  return (
    <div className="space-y-5">
      {/* Baseline */}
      <section>
        <p className={SECTION}>{t.baseline}</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="qf-employees" className={LABEL}>{t.employees}</label>
            <input id="qf-employees" type="number" min={1} max={100000} step={1} value={value.employeeCount} onChange={num("employeeCount")} className={FIELD} />
          </div>
          <div>
            <label htmlFor="qf-daily-hours" className={LABEL}>{t.dailyHours}</label>
            <input id="qf-daily-hours" type="number" min={0.1} max={24} step={0.5} value={value.dailyProcessHours} onChange={num("dailyProcessHours")} className={FIELD} />
          </div>
          <div>
            <label htmlFor="qf-hourly-cost" className={LABEL}>{t.hourlyCost}</label>
            <input id="qf-hourly-cost" type="number" min={1} max={10000} step={1} value={value.loadedHourlyCost} onChange={num("loadedHourlyCost")} className={FIELD} />
          </div>
          <div>
            <label htmlFor="qf-working-days" className={LABEL}>{t.workingDays}</label>
            <input id="qf-working-days" type="number" min={50} max={365} step={1} value={value.workingDaysPerYear} onChange={num("workingDaysPerYear")} className={FIELD} />
          </div>
        </div>
      </section>

      {/* Automation */}
      <section>
        <p className={SECTION}>{t.automation}</p>
        <label className={LABEL}>{t.automatable} — <span className="text-forest font-bold">{value.automatablePercent}%</span></label>
        <input
          type="range" min={1} max={100} step={1}
          value={value.automatablePercent}
          onChange={(e) => set("automatablePercent", parseInt(e.target.value))}
          className="w-full accent-forest"
        />
      </section>

      {/* Investment */}
      <section>
        <p className={SECTION}>{t.investment}</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="qf-impl-cost" className={LABEL}>{t.implCost}</label>
            <input id="qf-impl-cost" type="number" min={0} step={500} value={value.implementationCost} onChange={num("implementationCost")} className={FIELD} />
          </div>
          <div>
            <label htmlFor="qf-run-cost" className={LABEL}>{t.runCost}</label>
            <input id="qf-run-cost" type="number" min={0} step={50} value={value.monthlyRunCost} onChange={num("monthlyRunCost")} className={FIELD} />
          </div>
          <div className="col-span-2">
            <label className={LABEL}>{t.currency}</label>
            <select value={value.currency} onChange={(e) => set("currency", e.target.value as QuickModeInput["currency"])} className={FIELD}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name[locale]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Advanced toggle */}
      <button
        type="button"
        onClick={() => setShowAdvanced((v) => !v)}
        className="text-xs text-forest-dark/50 hover:text-forest flex items-center gap-1 transition-colors"
      >
        <span>{showAdvanced ? "▾" : "▸"}</span> {t.advanced}
      </button>

      {showAdvanced && (
        <section className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <label className={LABEL}>{t.adoption}</label>
            <input type="number" min={10} max={100} step={5} value={value.adoptionRate} onChange={num("adoptionRate")} className={FIELD} />
          </div>
          <div>
            <label className={LABEL}>{t.supervision}</label>
            <input type="number" min={0} max={50} step={5} value={value.supervisionRate} onChange={num("supervisionRate")} className={FIELD} />
          </div>
          <div>
            <label className={LABEL}>{t.realization}</label>
            <input type="number" min={0} max={100} step={5} value={value.financialRealizationRate} onChange={num("financialRealizationRate")} className={FIELD} />
          </div>
          <div>
            <label className={LABEL}>{t.deployment}</label>
            <input type="number" min={1} max={24} step={1} value={value.deploymentMonth} onChange={num("deploymentMonth")} className={FIELD} />
          </div>
          <div>
            <label className={LABEL}>{t.horizon}</label>
            <select value={value.horizon} onChange={(e) => set("horizon", parseInt(e.target.value) as QuickModeInput["horizon"])} className={FIELD}>
              {[12, 24, 36, 48, 60].map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>
          <div>
            <label className={LABEL}>{t.discount}</label>
            <input type="number" min={0} max={50} step={0.5} value={value.discountRate} onChange={num("discountRate")} className={FIELD} />
          </div>
        </section>
      )}

      {/* Reset */}
      <button
        type="button"
        onClick={() => onChange(QUICK_MODE_DEFAULTS)}
        className="text-xs text-forest-dark/40 hover:text-forest-dark transition-colors"
      >
        ↺ {t.reset}
      </button>
    </div>
  );
}
