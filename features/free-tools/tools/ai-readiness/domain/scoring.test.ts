import { describe, it, expect } from "vitest";
import { computeAiReadinessResult } from "./scoring";
import { questions } from "./questions";

function allAnswers(value: number): Record<string, number> {
  return Object.fromEntries(questions.map((q) => [q.id, value]));
}

describe("computeAiReadinessResult", () => {
  it("returns globalScore 0 for empty answers", () => {
    const result = computeAiReadinessResult({});
    expect(result.globalScore).toBe(0);
    expect(result.maturityLevel).toBe("initial");
  });

  it("returns globalScore 100 for all maximum answers", () => {
    const result = computeAiReadinessResult(allAnswers(4));
    expect(result.globalScore).toBe(100);
    expect(result.maturityLevel).toBe("optimizing");
  });

  it("returns low score for all minimum answers", () => {
    const result = computeAiReadinessResult(allAnswers(1));
    expect(result.globalScore).toBe(0);
    expect(result.maturityLevel).toBe("initial");
  });

  it("produces 9 dimension scores", () => {
    const result = computeAiReadinessResult(allAnswers(3));
    expect(result.dimensions).toHaveLength(9);
  });

  it("all dimension scores are between 0 and 100", () => {
    const result = computeAiReadinessResult(allAnswers(2));
    result.dimensions.forEach((d) => {
      expect(d.score).toBeGreaterThanOrEqual(0);
      expect(d.score).toBeLessThanOrEqual(100);
    });
  });

  it("roadmap has 3 phases", () => {
    const result = computeAiReadinessResult(allAnswers(2));
    expect(result.roadmap.days30).not.toHaveLength(0);
    expect(result.roadmap.days60).not.toHaveLength(0);
    expect(result.roadmap.days90).not.toHaveLength(0);
  });

  it("medium score yields 'defined' or 'managed' maturity", () => {
    const result = computeAiReadinessResult(allAnswers(3));
    expect(["defined", "managed"]).toContain(result.maturityLevel);
  });

  it("strengths come from high-scoring dimensions", () => {
    const mixedAnswers: Record<string, number> = {};
    questions.forEach((q) => {
      mixedAnswers[q.id] = q.dimension === "strategy" ? 4 : 1;
    });
    const result = computeAiReadinessResult(mixedAnswers, "en");
    // strategy dimension should appear in strengths
    const hasStrategy = result.strengths.some((s) =>
      s.toLowerCase().includes("strategy")
    );
    expect(hasStrategy).toBe(true);
  });
});
