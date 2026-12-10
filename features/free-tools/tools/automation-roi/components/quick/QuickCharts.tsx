"use client";

import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, ReferenceLine, Cell, CartesianGrid, Legend,
} from "recharts";
import type { SimulationResult } from "../../types";
import { formatCurrency } from "../../constants/currencies";

interface Props {
  result: SimulationResult;
  locale: "fr" | "en";
}

export default function QuickCharts({ result, locale }: Props) {
  const { currency, cashFlows, scenarios, metrics } = result;
  const fmt = (v: number) => formatCurrency(v, currency, locale, true);

  // Sample cumulative data — every 3 months for readability
  const cumulativeData = cashFlows
    .filter((m) => m.month % 3 === 0)
    .map((m) => ({
      month: `M${m.month}`,
      financial: Math.round(m.cumulativeFinancial),
      economic: Math.round(m.cumulativeEconomic),
    }));

  // Scenarios bar data
  const scenarioData = scenarios.map((s) => ({
    name: s.label[locale],
    value: Math.round(s.netBenefitFinancial),
  }));

  const payback = metrics.paybackMonths;
  const paybackX = payback.status === "valid" ? `M${Math.round(payback.value)}` : null;

  return (
    <div className="space-y-6">
      {/* Cumulative cash flows */}
      <div>
        <p className="text-xs font-semibold text-forest-dark/50 uppercase tracking-wide mb-3">
          {locale === "fr" ? "Flux cumulés" : "Cumulative cash flows"}
        </p>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={cumulativeData} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="gFinancial" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#234B3D" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#234B3D" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gEconomic" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#CE6B3D" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#CE6B3D" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#234B3D15" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={fmt} tick={{ fontSize: 10 }} width={72} />
            <Tooltip formatter={(v) => [fmt(v as number), ""]} />
            <ReferenceLine y={0} stroke="#234B3D" strokeDasharray="4 4" />
            {paybackX && (
              <ReferenceLine x={paybackX} stroke="#CE6B3D" strokeDasharray="4 4"
                label={{ value: locale === "fr" ? "Rentable" : "Break-even", fontSize: 10, fill: "#CE6B3D" }} />
            )}
            <Area type="monotone" dataKey="economic" name={locale === "fr" ? "ROI économique" : "Economic ROI"}
              stroke="#CE6B3D" strokeWidth={1.5} strokeDasharray="4 2" fill="url(#gEconomic)" dot={false} />
            <Area type="monotone" dataKey="financial" name={locale === "fr" ? "ROI financier" : "Financial ROI"}
              stroke="#234B3D" strokeWidth={2} fill="url(#gFinancial)" dot={false} />
            <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Scenario comparison */}
      <div>
        <p className="text-xs font-semibold text-forest-dark/50 uppercase tracking-wide mb-3">
          {locale === "fr" ? "Valeur nette par scénario" : "Net value by scenario"}
        </p>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={scenarioData} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={fmt} tick={{ fontSize: 10 }} width={72} />
            <Tooltip formatter={(v) => [fmt(v as number), ""]} />
            <ReferenceLine y={0} stroke="#234B3D" strokeDasharray="3 3" />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {scenarioData.map((entry, i) => (
                <Cell key={i} fill={entry.value >= 0 ? "#234B3D" : "#ef4444"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
