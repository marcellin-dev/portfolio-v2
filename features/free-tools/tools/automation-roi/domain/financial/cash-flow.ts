import type { QuickModeInput, AutomationBenefits, MonthlyCashFlow } from "../../types";

/**
 * Build adoption factors for each month [0..horizon].
 * Month 0 = day of investment. Deployment starts at deploymentMonth.
 * Linear ramp-up over 3 months after deployment.
 */
export function buildAdoptionFactors(
  horizon: number,
  deploymentMonth: number,
  finalAdoption: number  // 0–1
): number[] {
  const rampUp = 3;
  return Array.from({ length: horizon + 1 }, (_, t) => {
    if (t < deploymentMonth) return 0;
    const monthsAfter = t - deploymentMonth;
    if (monthsAfter >= rampUp) return finalAdoption;
    return finalAdoption * (monthsAfter / rampUp);
  });
}

/**
 * Build monthly cash flows.
 *
 * Month 0: investment only (no benefits, no run cost yet).
 * Month 1+: run cost always applies; benefits scale by adoption factor.
 */
export function buildMonthlyCashFlows(
  input: QuickModeInput,
  benefits: AutomationBenefits
): MonthlyCashFlow[] {
  const monthlyRate = Math.pow(1 + input.discountRate / 100, 1 / 12) - 1;
  const adoptionFactors = buildAdoptionFactors(
    input.horizon,
    input.deploymentMonth,
    input.adoptionRate / 100
  );

  const monthlyEconomicBenefit = benefits.economicValueNet / 12;
  const monthlyFinancialBenefit = benefits.financialSavings / 12;

  let cumulativeFinancial = 0;
  let cumulativeEconomic = 0;

  return Array.from({ length: input.horizon + 1 }, (_, t) => {
    const investmentCost = t === 0 ? input.implementationCost : 0;
    const operatingCost = t === 0 ? 0 : input.monthlyRunCost;
    const adoption = adoptionFactors[t];

    const financialBenefit = t === 0 ? 0 : monthlyFinancialBenefit * adoption;
    const economicBenefit = t === 0 ? 0 : monthlyEconomicBenefit * adoption;

    const netFinancial = financialBenefit - operatingCost - investmentCost;
    const netEconomic = economicBenefit - operatingCost - investmentCost;

    cumulativeFinancial += netFinancial;
    cumulativeEconomic += netEconomic;

    const discountFactor = 1 / Math.pow(1 + monthlyRate, t);

    return {
      month: t,
      investmentCost,
      operatingCost,
      financialBenefit,
      economicBenefit,
      netFinancial,
      netEconomic,
      cumulativeFinancial,
      cumulativeEconomic,
      adoptionFactor: adoption,
      discountFactor,
    };
  });
}
