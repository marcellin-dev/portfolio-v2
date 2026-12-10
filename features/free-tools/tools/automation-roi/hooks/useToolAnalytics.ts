"use client";

import { useEffect, useRef } from "react";
import type { QuickModeInput, SimulationResult } from "../types";

function getOrCreateSessionId(): string {
  try {
    const key = "roi-session-id";
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "unknown";
  }
}

interface AnalyticsPayload {
  mode: "quick" | "advanced";
  locale: string;
  input: QuickModeInput | object;
  result: SimulationResult | null;
}

export function useToolAnalytics(payload: AnalyticsPayload, debounceMs = 4000) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSentRef = useRef<string>("");

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      const key = JSON.stringify(payload.input);
      if (key === lastSentRef.current) return;
      lastSentRef.current = key;

      const resultSummary = payload.result
        ? {
            roiFinancial: payload.result.metrics.roiFinancial.value,
            roiEconomic: payload.result.metrics.roiEconomic.value,
            npvFinancial: payload.result.metrics.npvFinancial,
            irrAnnual: payload.result.metrics.irrAnnual.value,
            paybackMonths: payload.result.metrics.paybackMonths.value,
            tco: payload.result.metrics.tco,
            annualSaving: payload.result.benefits.financialSavings,
            fteEquivalent: payload.result.benefits.fteEquivalent,
            currency: payload.result.currency,
          }
        : {};

      try {
        await fetch("/api/tools/analytics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            toolId: "automation-roi",
            sessionId: getOrCreateSessionId(),
            mode: payload.mode,
            locale: payload.locale,
            input: payload.input,
            resultSummary,
          }),
        });
      } catch {
        // Silently fail — analytics must never break the tool
      }
    }, debounceMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [payload.input, payload.mode, payload.locale]); // eslint-disable-line react-hooks/exhaustive-deps
}
