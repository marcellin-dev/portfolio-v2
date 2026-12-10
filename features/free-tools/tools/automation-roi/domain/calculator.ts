import type { RoiInput, RoiResult, ScenarioResult } from "../schemas";

/**
 * All calculations are pure functions — no side effects, fully testable.
 *
 * Key distinction: "gross time value" = monetary value of hours freed.
 * "Net gain" = gross value minus all costs. Freed hours have value only
 * if they are redeployed productively.
 */

export function computeAnnualRepetitiveCost(input: RoiInput): number {
  return (
    input.employeeCount *
    input.workDaysPerYear *
    input.dailyRepetitiveHours *
    input.hourlyLaborCost
  );
}

export function computeRecoverableHours(input: RoiInput): number {
  const totalHours =
    input.employeeCount * input.workDaysPerYear * input.dailyRepetitiveHours;
  return totalHours * (input.automatablePercentage / 100);
}

export function computeGrossTimeValue(
  recoverableHours: number,
  hourlyLaborCost: number
): number {
  return recoverableHours * hourlyLaborCost;
}

function roiPercent(netGain: number, totalCost: number): number {
  if (totalCost === 0) return 0;
  return (netGain / totalCost) * 100;
}

function paybackMonths(
  monthlyGrossValue: number,
  implementationCost: number,
  monthlyRunCost: number
): number | null {
  const monthlyNet = monthlyGrossValue - monthlyRunCost;
  if (monthlyNet <= 0) return null;
  const m = Math.ceil(implementationCost / monthlyNet);
  return m > 120 ? null : m;
}

function buildProjections(
  monthlyGrossValue: number,
  implementationCost: number,
  monthlyRunCost: number
): { months: number; cumulative: number }[] {
  return [12, 24, 36].map((m) => ({
    months: m,
    cumulative: monthlyGrossValue * m - (implementationCost + monthlyRunCost * m),
  }));
}

function buildScenario(
  label: string,
  factor: number,
  grossTimeValue: number,
  implementationCost: number,
  monthlyRunCost: number
): ScenarioResult {
  const adjusted = grossTimeValue * factor;
  const totalCostYear1 = implementationCost + monthlyRunCost * 12;
  const netGain = adjusted - totalCostYear1;
  const roi = roiPercent(netGain, totalCostYear1);
  const pb = paybackMonths(adjusted / 12, implementationCost, monthlyRunCost);
  return { label, factor, netGain, roi, paybackMonths: pb };
}

/** Main entry point — computes full ROI results from raw inputs. */
export function computeRoiResult(input: RoiInput): RoiResult {
  const annualRepetitiveCost = computeAnnualRepetitiveCost(input);
  const recoverableHours = computeRecoverableHours(input);
  const hoursPerDay = input.dailyRepetitiveHours > 0 ? input.dailyRepetitiveHours : 8;
  const recoverableDays = recoverableHours / hoursPerDay;
  const grossTimeValue = computeGrossTimeValue(recoverableHours, input.hourlyLaborCost);

  const totalCostYear1 = input.implementationCost + input.monthlyRunCost * 12;
  const netGainYear1 = grossTimeValue - totalCostYear1;
  const roi = roiPercent(netGainYear1, totalCostYear1);
  const monthlyGross = grossTimeValue / 12;
  const pb = paybackMonths(monthlyGross, input.implementationCost, input.monthlyRunCost);

  return {
    annualRepetitiveCost,
    recoverableHoursPerYear: recoverableHours,
    recoverableDaysPerYear: recoverableDays,
    grossTimeValue,
    netGainYear1,
    roiPercent: roi,
    paybackMonths: pb,
    projections: buildProjections(monthlyGross, input.implementationCost, input.monthlyRunCost),
    scenarios: [
      buildScenario("Pessimiste", 0.5, grossTimeValue, input.implementationCost, input.monthlyRunCost),
      buildScenario("Réaliste", 1.0, grossTimeValue, input.implementationCost, input.monthlyRunCost),
      buildScenario("Optimiste", 1.3, grossTimeValue, input.implementationCost, input.monthlyRunCost),
    ],
    isProfitable: netGainYear1 > 0,
    currency: input.currency,
  };
}
