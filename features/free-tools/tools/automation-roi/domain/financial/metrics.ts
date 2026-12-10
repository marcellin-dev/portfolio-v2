import type { FinancialIndicator } from "../../types";

/** Total Cost of Ownership over a given number of months. */
export function computeTCO(
  implementationCost: number,
  monthlyRunCost: number,
  months: number
): number {
  return implementationCost + monthlyRunCost * months;
}

/** ROI = (netBenefit / totalCost) × 100 */
export function computeROI(
  netBenefit: number,
  totalCost: number
): FinancialIndicator {
  if (totalCost <= 0) return { value: 0, status: "not_applicable" };
  return { value: (netBenefit / totalCost) * 100, status: "valid" };
}

/** Benefit-Cost Ratio = PV(benefits) / PV(costs) */
export function computeBCR(
  pvBenefits: number,
  pvCosts: number
): FinancialIndicator {
  if (pvCosts <= 0) return { value: 0, status: "not_applicable" };
  return { value: pvBenefits / pvCosts, status: "valid" };
}

/** Net Present Value using monthly discount rate. */
export function computeNPV(
  cashFlows: number[],
  annualDiscountRate: number
): number {
  const monthlyRate = Math.pow(1 + annualDiscountRate / 100, 1 / 12) - 1;
  return cashFlows.reduce(
    (sum, cf, t) => sum + cf / Math.pow(1 + monthlyRate, t),
    0
  );
}

/**
 * Monthly IRR via Newton-Raphson, then annualized.
 * Returns not_converged if cash flows have no sign change or iteration fails.
 */
export function computeIRR(cashFlows: number[]): FinancialIndicator {
  const hasNeg = cashFlows.some((c) => c < 0);
  const hasPos = cashFlows.some((c) => c > 0);
  if (!hasNeg || !hasPos) return { value: 0, status: "not_applicable" };

  const npvAt = (r: number) =>
    cashFlows.reduce((s, cf, t) => s + cf / Math.pow(1 + r, t), 0);

  const dnpvAt = (r: number) =>
    cashFlows.reduce(
      (s, cf, t) => s - (t * cf) / (Math.pow(1 + r, t) * (1 + r)),
      0
    );

  let rate = 0.01;
  const MAX_ITER = 200;
  const TOLERANCE = 1e-8;

  for (let i = 0; i < MAX_ITER; i++) {
    const f = npvAt(rate);
    const df = dnpvAt(rate);
    if (Math.abs(df) < 1e-15) break;
    const next = rate - f / df;
    if (!isFinite(next)) break;
    const clamped = Math.max(-0.9999, Math.min(50, next));
    if (Math.abs(clamped - rate) < TOLERANCE) {
      const annual = Math.pow(1 + clamped, 12) - 1;
      return { value: annual * 100, status: "valid" };
    }
    rate = clamped;
  }

  return { value: 0, status: "not_converged" };
}

/**
 * Payback period: first month where cumulative cash flow crosses zero.
 * Uses linear interpolation for sub-month precision.
 */
export function computePayback(cashFlows: number[]): FinancialIndicator {
  let cumulative = 0;
  for (let t = 0; t < cashFlows.length; t++) {
    const prev = cumulative;
    cumulative += cashFlows[t];
    if (t === 0 && cumulative >= 0) return { value: 0, status: "valid" };
    if (prev < 0 && cumulative >= 0) {
      const fraction = -prev / (cumulative - prev);
      return { value: t - 1 + fraction, status: "valid" };
    }
  }
  return { value: cashFlows.length, status: "not_reached" };
}
