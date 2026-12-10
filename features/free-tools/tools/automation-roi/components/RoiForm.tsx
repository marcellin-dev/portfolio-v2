"use client";

import { useState } from "react";
import type { RoiInput, Currency } from "../schemas";
import { SUPPORTED_CURRENCIES } from "../schemas";

interface RoiFormProps {
  onCompute: (input: RoiInput) => void;
  locale: "fr" | "en";
}

const defaults: RoiInput = {
  employeeCount: 5,
  workDaysPerYear: 220,
  dailyRepetitiveHours: 2,
  hourlyLaborCost: 45,
  automatablePercentage: 60,
  implementationCost: 10000,
  monthlyRunCost: 300,
  currency: "EUR",
};

const labels = {
  fr: {
    employees: "Collaborateurs concernés",
    workDays: "Jours travaillés / an",
    dailyHours: "Heures répétitives / jour",
    hourlyRate: "Coût horaire chargé",
    automatable: "Part automatisable (%)",
    implCost: "Coût d'implémentation",
    runCost: "Coût de fonctionnement / mois",
    currency: "Devise",
    compute: "Calculer mon ROI",
    reset: "Réinitialiser",
  },
  en: {
    employees: "Employees involved",
    workDays: "Working days / year",
    dailyHours: "Repetitive hours / day",
    hourlyRate: "Fully-loaded hourly cost",
    automatable: "Automatable share (%)",
    implCost: "Implementation cost",
    runCost: "Monthly operating cost",
    currency: "Currency",
    compute: "Calculate ROI",
    reset: "Reset",
  },
};

function NumberField({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-forest-dark/80">{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step ?? 1}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="border border-forest-dark/20 rounded px-3 py-2 text-forest-dark bg-white focus:outline-none focus:ring-2 focus:ring-forest/40 text-sm"
      />
    </label>
  );
}

export default function RoiForm({ onCompute, locale }: RoiFormProps) {
  const t = labels[locale];
  const [form, setForm] = useState<RoiInput>(defaults);

  function set<K extends keyof RoiInput>(key: K, value: RoiInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onCompute(form);
      }}
      className="space-y-6"
    >
      {/* Workforce */}
      <fieldset className="space-y-4">
        <legend className="text-xs font-semibold text-terracotta uppercase tracking-widest">
          {locale === "fr" ? "Équipe" : "Workforce"}
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField
            label={t.employees}
            value={form.employeeCount}
            min={1}
            max={10000}
            onChange={(v) => set("employeeCount", v)}
          />
          <NumberField
            label={t.workDays}
            value={form.workDaysPerYear}
            min={100}
            max={365}
            onChange={(v) => set("workDaysPerYear", v)}
          />
          <NumberField
            label={t.dailyHours}
            value={form.dailyRepetitiveHours}
            min={0.1}
            max={24}
            step={0.5}
            onChange={(v) => set("dailyRepetitiveHours", v)}
          />
          <NumberField
            label={t.hourlyRate}
            value={form.hourlyLaborCost}
            min={1}
            max={10000}
            step={1}
            onChange={(v) => set("hourlyLaborCost", v)}
          />
        </div>
      </fieldset>

      {/* Automation */}
      <fieldset className="space-y-4">
        <legend className="text-xs font-semibold text-terracotta uppercase tracking-widest">
          {locale === "fr" ? "Automatisation" : "Automation"}
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-forest-dark/80">
              {t.automatable} — {form.automatablePercentage}%
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={form.automatablePercentage}
              onChange={(e) => set("automatablePercentage", parseInt(e.target.value))}
              className="accent-forest"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-forest-dark/80">{t.currency}</span>
            <select
              value={form.currency}
              onChange={(e) => set("currency", e.target.value as Currency)}
              className="border border-forest-dark/20 rounded px-3 py-2 text-forest-dark bg-white text-sm focus:outline-none focus:ring-2 focus:ring-forest/40"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
      </fieldset>

      {/* Investment */}
      <fieldset className="space-y-4">
        <legend className="text-xs font-semibold text-terracotta uppercase tracking-widest">
          {locale === "fr" ? "Investissement" : "Investment"}
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField
            label={t.implCost}
            value={form.implementationCost}
            min={0}
            max={100_000_000}
            step={500}
            onChange={(v) => set("implementationCost", v)}
          />
          <NumberField
            label={t.runCost}
            value={form.monthlyRunCost}
            min={0}
            max={100_000}
            step={50}
            onChange={(v) => set("monthlyRunCost", v)}
          />
        </div>
      </fieldset>

      <div className="flex gap-3">
        <button
          type="submit"
          className="flex-1 bg-forest text-ivory font-medium py-2.5 px-6 rounded hover:bg-forest-light transition-colors text-sm"
        >
          {t.compute}
        </button>
        <button
          type="button"
          onClick={() => setForm(defaults)}
          className="border border-forest-dark/25 text-forest-dark/60 font-medium py-2.5 px-4 rounded hover:border-forest hover:text-forest transition-colors text-sm"
        >
          {t.reset}
        </button>
      </div>
    </form>
  );
}
