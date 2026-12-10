"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  Legend,
} from "recharts";
import type { RoiResult } from "../schemas";

interface Props {
  result: RoiResult;
  locale: "fr" | "en";
}

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
    notation: Math.abs(value) >= 1_000_000 ? "compact" : "standard",
  }).format(value);
}

export default function RoiCharts({ result, locale }: Props) {
  const { currency } = result;

  const scenarioData = result.scenarios.map((s) => ({
    name: s.label,
    gain: Math.round(s.netGain),
    roi: Math.round(s.roi),
  }));

  const projectionData = result.projections.map((p) => ({
    name: `${p.months} ${locale === "fr" ? "mois" : "mo."}`,
    cumulative: Math.round(p.cumulative),
  }));

  return (
    <div className="space-y-8">
      {/* Scenario comparison */}
      <div>
        <h4 className="text-sm font-semibold text-forest-dark/70 uppercase tracking-wide mb-3">
          {locale === "fr" ? "Gain net par scénario (an 1)" : "Net gain by scenario (year 1)"}
        </h4>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={scenarioData} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis
              tickFormatter={(v) => formatCurrency(v, currency)}
              tick={{ fontSize: 11 }}
              width={80}
            />
            <Tooltip
              formatter={(v) => [formatCurrency(v as number, currency), locale === "fr" ? "Gain net" : "Net gain"]}
            />
            <ReferenceLine y={0} stroke="#234B3D" strokeDasharray="3 3" />
            <Bar dataKey="gain" radius={[4, 4, 0, 0]}>
              {scenarioData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.gain >= 0 ? "#234B3D" : "#CE6B3D"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Cumulative projection */}
      <div>
        <h4 className="text-sm font-semibold text-forest-dark/70 uppercase tracking-wide mb-3">
          {locale === "fr" ? "Gain cumulé (scénario réaliste)" : "Cumulative gain (realistic scenario)"}
        </h4>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={projectionData} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#234B3D15" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis
              tickFormatter={(v) => formatCurrency(v, currency)}
              tick={{ fontSize: 11 }}
              width={80}
            />
            <Tooltip
              formatter={(v) => [formatCurrency(v as number, currency), locale === "fr" ? "Gain cumulé" : "Cumulative gain"]}
            />
            <ReferenceLine y={0} stroke="#CE6B3D" strokeDasharray="3 3" />
            <Line
              type="monotone"
              dataKey="cumulative"
              stroke="#234B3D"
              strokeWidth={2}
              dot={{ fill: "#234B3D", r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
