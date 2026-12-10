"use client";

import { useState } from "react";
import { questions } from "../domain/questions";
import { computeAiReadinessResult } from "../domain/scoring";
import type { AiReadinessResult } from "../domain/scoring";
import AssessmentResults from "./AssessmentResults";
import type { ToolComponentProps } from "@/features/free-tools/types";

type Step = "intro" | "questions" | "results";

export default function AiReadinessAssessment({ locale }: ToolComponentProps) {
  const [step, setStep] = useState<Step>("intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<AiReadinessResult | null>(null);
  const isFr = locale === "fr";

  function handleAnswer(questionId: string, value: number) {
    const updated = { ...answers, [questionId]: value };
    setAnswers(updated);
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
    } else {
      setResult(computeAiReadinessResult(updated, locale));
      setStep("results");
    }
  }

  function handleBack() {
    if (current > 0) setCurrent((c) => c - 1);
  }

  function restart() {
    setCurrent(0);
    setAnswers({});
    setResult(null);
    setStep("intro");
  }

  if (step === "results" && result) {
    return <AssessmentResults result={result} locale={locale} onRestart={restart} />;
  }

  if (step === "intro") {
    return (
      <div className="space-y-6">
        <div className="rounded-xl bg-forest/5 border border-forest/15 p-6">
          <h2 className="font-heading font-semibold text-forest-dark text-lg mb-2">
            {isFr ? "Comment fonctionne le diagnostic ?" : "How does the assessment work?"}
          </h2>
          <ul className="space-y-2 text-sm text-forest-dark/80">
            {(isFr
              ? [
                  `${questions.length} questions réparties sur 9 dimensions`,
                  "Résultats instantanés — aucune inscription requise",
                  "Score pondéré sur 100 avec niveau de maturité",
                  "Actions prioritaires et roadmap personnalisées",
                  "Données non transmises — calcul 100% local",
                ]
              : [
                  `${questions.length} questions across 9 dimensions`,
                  "Instant results — no registration required",
                  "Weighted score out of 100 with maturity level",
                  "Priority actions and personalized roadmap",
                  "Data not transmitted — 100% local calculation",
                ]
            ).map((item, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-forest font-bold shrink-0">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <button
          onClick={() => setStep("questions")}
          className="w-full bg-forest text-ivory font-medium py-3 px-6 rounded hover:bg-forest-light transition-colors text-sm"
        >
          {isFr ? "Démarrer le diagnostic →" : "Start assessment →"}
        </button>
      </div>
    );
  }

  const question = questions[current];
  const answers_ = isFr ? question.fr.answers : question.en.answers;
  const text = isFr ? question.fr.text : question.en.text;
  const progress = Math.round(((current + 1) / questions.length) * 100);
  const currentAnswer = answers[question.id];

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs text-forest-dark/50 mb-1.5">
          <span>
            {isFr ? "Question" : "Question"} {current + 1} / {questions.length}
          </span>
          <span>{progress}%</span>
        </div>
        <div className="h-1.5 bg-forest-dark/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-forest rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="min-h-[80px]">
        <p className="text-xs font-semibold text-terracotta uppercase tracking-widest mb-3">
          {isFr
            ? `Dimension : ${question.dimension}`
            : `Dimension: ${question.dimension}`}
        </p>
        <p className="font-heading text-forest-dark text-base font-medium leading-relaxed">
          {text}
        </p>
      </div>

      {/* Answer options */}
      <div className="grid grid-cols-1 gap-2">
        {answers_.map((answer) => (
          <button
            key={answer.value}
            onClick={() => handleAnswer(question.id, answer.value)}
            className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
              currentAnswer === answer.value
                ? "border-forest bg-forest/10 text-forest"
                : "border-forest-dark/15 text-forest-dark/70 hover:border-forest/50 hover:text-forest-dark"
            }`}
          >
            {answer.label}
          </button>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex gap-3">
        {current > 0 && (
          <button
            onClick={handleBack}
            className="border border-forest-dark/25 text-forest-dark/60 text-sm font-medium py-2 px-4 rounded hover:border-forest hover:text-forest transition-colors"
          >
            {isFr ? "← Précédent" : "← Back"}
          </button>
        )}
      </div>
    </div>
  );
}
