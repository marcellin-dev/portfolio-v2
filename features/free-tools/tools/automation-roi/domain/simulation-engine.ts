import type {
  QuickModeInput, SimulationResult, FinancialMetrics, ScenarioResult,
} from "../types";
import { buildMonthlyCashFlows } from "./financial/cash-flow";
import {
  computeTCO, computeROI, computeNPV, computeIRR, computePayback, computeBCR,
} from "./financial/metrics";
import { computeProcessBaseline, computeAutomationBenefits } from "./process/employee";
import { SCENARIO_FACTORS } from "../constants/defaults";

function computeMetrics(
  input: QuickModeInput,
  cashFlows: ReturnType<typeof buildMonthlyCashFlows>,
  financialSavings: number,
  economicValueNet: number
): FinancialMetrics {
  const tco = computeTCO(input.implementationCost, input.monthlyRunCost, input.horizon);
  const totalFinancialBenefits = cashFlows.slice(1).reduce((s, m) => s + m.financialBenefit, 0);
  const totalEconomicBenefits = cashFlows.slice(1).reduce((s, m) => s + m.economicBenefit, 0);

  const netBenefitFinancial = totalFinancialBenefits - tco;
  const netBenefitEconomic = totalEconomicBenefits - tco;

  const financialNetFlows = cashFlows.map((m) => m.netFinancial);
  const economicNetFlows = cashFlows.map((m) => m.netEconomic);

  const pvFinancialBenefits = cashFlows.reduce(
    (s, m) => s + m.financialBenefit * m.discountFactor, 0
  );
  const pvEconomicBenefits = cashFlows.reduce(
    (s, m) => s + m.economicBenefit * m.discountFactor, 0
  );
  const pvCosts = cashFlows.reduce(
    (s, m) => s + (m.investmentCost + m.operatingCost) * m.discountFactor, 0
  );

  return {
    tco,
    totalFinancialBenefits,
    totalEconomicBenefits,
    netBenefitFinancial,
    netBenefitEconomic,
    roiFinancial: computeROI(netBenefitFinancial, tco),
    roiEconomic: computeROI(netBenefitEconomic, tco),
    npvFinancial: computeNPV(financialNetFlows, input.discountRate),
    npvEconomic: computeNPV(economicNetFlows, input.discountRate),
    irrAnnual: computeIRR(financialNetFlows),
    paybackMonths: computePayback(financialNetFlows),
    bcrFinancial: computeBCR(pvFinancialBenefits, pvCosts),
    horizon: input.horizon,
  };
}

function computeScenario(
  input: QuickModeInput,
  type: "pessimistic" | "optimistic"
): ScenarioResult {
  const factors = SCENARIO_FACTORS[type];
  const modified: QuickModeInput = {
    ...input,
    automatablePercent: Math.min(
      100,
      input.automatablePercent * factors.automatableMultiplier
    ),
    implementationCost: input.implementationCost * factors.implementationMultiplier,
    monthlyRunCost: input.monthlyRunCost * factors.monthlyRunMultiplier,
    deploymentMonth: input.deploymentMonth + factors.deploymentDelay,
    financialRealizationRate: Math.min(
      100,
      input.financialRealizationRate * factors.realizationMultiplier
    ),
  };

  const baseline = computeProcessBaseline(modified);
  const benefits = computeAutomationBenefits(modified, baseline);
  const cashFlows = buildMonthlyCashFlows(modified, benefits);
  const tco = computeTCO(modified.implementationCost, modified.monthlyRunCost, modified.horizon);
  const totalFinancial = cashFlows.slice(1).reduce((s, m) => s + m.financialBenefit, 0);
  const netBenefitFinancial = totalFinancial - tco;
  const financialFlows = cashFlows.map((m) => m.netFinancial);

  return {
    type,
    label: type === "pessimistic"
      ? { fr: "Pessimiste", en: "Pessimistic" }
      : { fr: "Optimiste", en: "Optimistic" },
    tco,
    netBenefitFinancial,
    roiFinancial: computeROI(netBenefitFinancial, tco),
    npvFinancial: computeNPV(financialFlows, modified.discountRate),
    paybackMonths: computePayback(financialFlows),
  };
}

/** Main entry point — pure, no side effects. */
export function runSimulation(input: QuickModeInput): SimulationResult {
  const baseline = computeProcessBaseline(input);
  const benefits = computeAutomationBenefits(input, baseline);
  const cashFlows = buildMonthlyCashFlows(input, benefits);
  const metrics = computeMetrics(input, cashFlows, benefits.financialSavings, benefits.economicValueNet);

  const realisticTco = computeTCO(input.implementationCost, input.monthlyRunCost, input.horizon);
  const realisticTotal = cashFlows.slice(1).reduce((s, m) => s + m.financialBenefit, 0);
  const realisticFlows = cashFlows.map((m) => m.netFinancial);

  const scenarios: ScenarioResult[] = [
    computeScenario(input, "pessimistic"),
    {
      type: "realistic",
      label: { fr: "Réaliste", en: "Realistic" },
      tco: realisticTco,
      netBenefitFinancial: realisticTotal - realisticTco,
      roiFinancial: computeROI(realisticTotal - realisticTco, realisticTco),
      npvFinancial: computeNPV(realisticFlows, input.discountRate),
      paybackMonths: computePayback(realisticFlows),
    },
    computeScenario(input, "optimistic"),
  ];

  return {
    mode: "quick",
    schemaVersion: 1,
    calculationVersion: "2.0.0",
    input,
    baseline,
    benefits,
    metrics,
    cashFlows,
    scenarios,
    currency: input.currency,
    computedAt: new Date().toISOString(),
  };
}
