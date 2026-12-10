import { describe, it, expect } from "vitest";
import {
  computeAnnualRepetitiveCost,
  computeRecoverableHours,
  computeGrossTimeValue,
  computeRoiResult,
} from "./calculator";
import type { RoiInput } from "../schemas";

const baseInput: RoiInput = {
  employeeCount: 10,
  workDaysPerYear: 220,
  dailyRepetitiveHours: 2,
  hourlyLaborCost: 50,
  automatablePercentage: 70,
  implementationCost: 20000,
  monthlyRunCost: 500,
  currency: "EUR",
};

describe("computeAnnualRepetitiveCost", () => {
  it("computes correct annual cost", () => {
    // 10 employees × 220 days × 2h × 50€ = 220,000
    expect(computeAnnualRepetitiveCost(baseInput)).toBe(220_000);
  });

  it("scales linearly with employee count", () => {
    const double = { ...baseInput, employeeCount: 20 };
    expect(computeAnnualRepetitiveCost(double)).toBe(440_000);
  });
});

describe("computeRecoverableHours", () => {
  it("applies automatable percentage correctly", () => {
    // 10 × 220 × 2 × 0.7 = 3,080 hours
    expect(computeRecoverableHours(baseInput)).toBeCloseTo(3080, 0);
  });

  it("returns 0 when automatable percentage is 0", () => {
    expect(computeRecoverableHours({ ...baseInput, automatablePercentage: 0 })).toBe(0);
  });

  it("returns all hours when automatable percentage is 100", () => {
    // 10 × 220 × 2 = 4,400
    expect(computeRecoverableHours({ ...baseInput, automatablePercentage: 100 })).toBe(4400);
  });
});

describe("computeGrossTimeValue", () => {
  it("multiplies hours by cost rate", () => {
    expect(computeGrossTimeValue(1000, 50)).toBe(50_000);
  });
});

describe("computeRoiResult", () => {
  it("returns all required fields", () => {
    const result = computeRoiResult(baseInput);
    expect(result).toHaveProperty("annualRepetitiveCost");
    expect(result).toHaveProperty("recoverableHoursPerYear");
    expect(result).toHaveProperty("recoverableDaysPerYear");
    expect(result).toHaveProperty("grossTimeValue");
    expect(result).toHaveProperty("netGainYear1");
    expect(result).toHaveProperty("roiPercent");
    expect(result).toHaveProperty("paybackMonths");
    expect(result).toHaveProperty("projections");
    expect(result).toHaveProperty("scenarios");
    expect(result).toHaveProperty("isProfitable");
  });

  it("produces 3 projections (12, 24, 36 months)", () => {
    const result = computeRoiResult(baseInput);
    expect(result.projections).toHaveLength(3);
    expect(result.projections.map((p) => p.months)).toEqual([12, 24, 36]);
  });

  it("produces 3 scenarios (pessimiste, réaliste, optimiste)", () => {
    const result = computeRoiResult(baseInput);
    expect(result.scenarios).toHaveLength(3);
  });

  it("optimiste scenario has better ROI than pessimiste", () => {
    const result = computeRoiResult(baseInput);
    const [pessimiste, , optimiste] = result.scenarios;
    expect(optimiste.roi).toBeGreaterThan(pessimiste.roi);
  });

  it("marks non-profitable when costs exceed benefits", () => {
    const expensive = { ...baseInput, implementationCost: 1_000_000, monthlyRunCost: 10_000 };
    const result = computeRoiResult(expensive);
    expect(result.isProfitable).toBe(false);
  });

  it("paybackMonths is null when not profitable", () => {
    const expensive = { ...baseInput, implementationCost: 10_000_000 };
    const result = computeRoiResult(expensive);
    expect(result.paybackMonths).toBeNull();
  });

  it("currency is preserved", () => {
    const result = computeRoiResult({ ...baseInput, currency: "XAF" });
    expect(result.currency).toBe("XAF");
  });
});
