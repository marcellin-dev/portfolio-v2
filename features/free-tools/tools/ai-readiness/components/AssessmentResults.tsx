"use client";

import type { AiReadinessResult } from "../domain/scoring";
import { MATURITY_LABELS } from "../domain/scoring";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from "recharts";

interface Props {
  result: AiReadinessResult;
  locale: "fr" | "en";
  onRestart: () => void;
}

function ScoreGauge({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 60 ? "#234B3D" : score >= 40 ? "#2E6350" : "#CE6B3D";

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={100} height={100} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#234B3D15" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
        />
      </svg>
      <span className="absolute text-2xl font-bold font-heading text-forest-dark">{score}</span>
    </div>
  );
}

export default function AssessmentResults({ result, locale, onRestart }: Props) {
  const isFr = locale === "fr";
  const maturity = MATURITY_LABELS[result.maturityLevel];

  const radarData = result.dimensions.map((d) => ({
    subject: isFr ? d.labelFr : d.labelEn,
    score: d.score,
    fullMark: 100,
  }));

  return (
    <div className="space-y-6">
      {/* Score + maturity */}
      <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-xl bg-forest/5 border border-forest/15">
        <ScoreGauge score={result.globalScore} />
        <div>
          <p className="text-xs font-semibold text-forest-dark/50 uppercase tracking-widest mb-1">
            {isFr ? "Score de maturité IA" : "AI Maturity Score"}
          </p>
          <p className={`text-2xl font-bold font-heading ${maturity.color}`}>
            {isFr ? maturity.fr : maturity.en}
          </p>
          <p className="text-sm text-forest-dark/60 mt-1">
            {isFr
              ? "Indicateur d'auto-évaluation — non certifié"
              : "Self-assessment indicator — not certified"}
          </p>
        </div>
      </div>

      {/* Radar */}
      <div>
        <h3 className="text-sm font-semibold text-forest-dark/70 uppercase tracking-wide mb-3">
          {isFr ? "Score par dimension" : "Score by dimension"}
        </h3>
        <ResponsiveContainer width="100%" height={260}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#234B3D15" />
            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
            <Radar
              name="Score"
              dataKey="score"
              stroke="#234B3D"
              fill="#234B3D"
              fillOpacity={0.15}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Dimension scores */}
      <div className="space-y-2">
        {result.dimensions.map((d) => (
          <div key={d.dimension} className="flex items-center gap-3">
            <span className="text-xs text-forest-dark/60 w-32 shrink-0 truncate">
              {isFr ? d.labelFr : d.labelEn}
            </span>
            <div className="flex-1 h-2 bg-forest-dark/10 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${d.score}%`,
                  background: d.score >= 60 ? "#234B3D" : d.score >= 40 ? "#2E6350" : "#CE6B3D",
                }}
              />
            </div>
            <span className="text-xs font-medium text-forest-dark/70 w-8 text-right">{d.score}</span>
          </div>
        ))}
      </div>

      {/* Strengths & weaknesses */}
      {(result.strengths.length > 0 || result.weaknesses.length > 0) && (
        <div className="grid sm:grid-cols-2 gap-4">
          {result.strengths.length > 0 && (
            <div className="rounded-lg border border-forest/20 bg-forest/5 p-4">
              <p className="text-xs font-semibold text-forest uppercase tracking-wide mb-2">
                {isFr ? "✓ Points forts" : "✓ Strengths"}
              </p>
              <ul className="space-y-1">
                {result.strengths.map((s) => (
                  <li key={s} className="text-sm text-forest-dark/80">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {result.weaknesses.length > 0 && (
            <div className="rounded-lg border border-terracotta/20 bg-terracotta/5 p-4">
              <p className="text-xs font-semibold text-terracotta uppercase tracking-wide mb-2">
                {isFr ? "⚠ Points d'attention" : "⚠ Areas for improvement"}
              </p>
              <ul className="space-y-1">
                {result.weaknesses.map((w) => (
                  <li key={w} className="text-sm text-forest-dark/80">
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Priority actions */}
      {result.priorityActions.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-forest-dark/70 uppercase tracking-wide mb-3">
            {isFr ? "Actions prioritaires" : "Priority actions"}
          </h3>
          <ul className="space-y-2">
            {result.priorityActions.map((action, i) => (
              <li key={i} className="flex gap-3 text-sm text-forest-dark/80">
                <span className="text-terracotta font-bold shrink-0">{i + 1}.</span>
                {action}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Roadmap */}
      <div>
        <h3 className="text-sm font-semibold text-forest-dark/70 uppercase tracking-wide mb-3">
          {isFr ? "Roadmap suggérée" : "Suggested roadmap"}
        </h3>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { label: isFr ? "30 jours" : "30 days", items: result.roadmap.days30 },
            { label: isFr ? "60 jours" : "60 days", items: result.roadmap.days60 },
            { label: isFr ? "90 jours" : "90 days", items: result.roadmap.days90 },
          ].map((phase) => (
            <div key={phase.label} className="rounded-lg border border-forest-dark/15 p-3">
              <p className="text-xs font-semibold text-terracotta uppercase tracking-wide mb-2">
                {phase.label}
              </p>
              <ul className="space-y-1.5">
                {phase.items.map((item, i) => (
                  <li key={i} className="text-xs text-forest-dark/70 leading-relaxed">
                    • {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="rounded-xl bg-forest-dark text-ivory p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="font-heading font-semibold text-sm">
            {isFr
              ? "Vous souhaitez un diagnostic personnalisé ?"
              : "Want a personalized assessment?"}
          </p>
          <p className="text-xs text-ivory/70 mt-0.5">
            {isFr
              ? "Discutons de votre situation et des opportunités spécifiques à votre organisation."
              : "Let's discuss your situation and opportunities specific to your organization."}
          </p>
        </div>
        <a
          href="/fr/contact"
          className="shrink-0 inline-flex items-center bg-terracotta text-ivory text-sm font-medium px-5 py-2.5 rounded hover:bg-terracotta-dark transition-colors"
        >
          {isFr ? "Me contacter" : "Contact me"}
        </a>
      </div>

      <button
        onClick={onRestart}
        className="text-sm text-forest-dark/60 hover:text-forest underline underline-offset-2 transition-colors"
      >
        {isFr ? "← Recommencer le diagnostic" : "← Restart assessment"}
      </button>
    </div>
  );
}
