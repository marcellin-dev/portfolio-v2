import type { QuickModeInput, ProcessBaseline, AutomationBenefits } from "../../types";
import { ANNUAL_WORKING_HOURS } from "../../constants/defaults";

/** Compute the annual cost of a manual process (employee-based method). */
export function computeProcessBaseline(input: QuickModeInput): ProcessBaseline {
  const annualHours =
    input.employeeCount * input.dailyProcessHours * input.workingDaysPerYear;
  const annualCost = annualHours * input.loadedHourlyCost;
  return { annualHours, annualCost };
}

/**
 * Compute automation benefits.
 *
 * Key invariant: financialSavings ≤ economicValueNet.
 * We never add economicValueNet AND financialSavings — only one is used per ROI view.
 */
export function computeAutomationBenefits(
  input: QuickModeInput,
  baseline: ProcessBaseline
): AutomationBenefits {
  const automatable = input.automatablePercent / 100;
  const adoption = input.adoptionRate / 100;
  const supervision = input.supervisionRate / 100;
  const realizationRate = input.financialRealizationRate / 100;

  const recoverableHoursGross = baseline.annualHours * automatable * adoption;
  const supervisedHours = recoverableHoursGross * supervision;
  const recoverableHoursNet = recoverableHoursGross - supervisedHours;

  const economicValueGross = recoverableHoursGross * input.loadedHourlyCost;
  const economicValueNet = recoverableHoursNet * input.loadedHourlyCost;

  // Financial savings = only the portion that reduces actual cash outflows
  const financialSavings = economicValueNet * realizationRate;

  const fteEquivalent = recoverableHoursNet / ANNUAL_WORKING_HOURS;

  return {
    recoverableHoursGross,
    supervisedHours,
    recoverableHoursNet,
    economicValueGross,
    economicValueNet,
    financialSavings,
    fteEquivalent,
  };
}
