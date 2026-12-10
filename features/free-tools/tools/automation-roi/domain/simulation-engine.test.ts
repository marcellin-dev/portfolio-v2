import { describe, it, expect } from "vitest";
import { runSimulation } from "./simulation-engine";
import { computeNPV, computeIRR, computePayback, computeROI, computeTCO } from "./financial/metrics";
import { buildMonthlyCashFlows } from "./financial/cash-flow";
import { computeProcessBaseline, computeAutomationBenefits } from "./process/employee";
import { QUICK_MODE_DEFAULTS } from "../constants/defaults";
import type { QuickModeInput } from "../types";

const BASE: QuickModeInput = { ...QUICK_MODE_DEFAULTS };

// ── Process baseline ──────────────────────────────────────────────────────────

describe("computeProcessBaseline", () => {
  it("annual hours = employees × daily hours × working days", () => {
    const r = computeProcessBaseline({ ...BASE, employeeCount: 10, dailyProcessHours: 2, workingDaysPerYear: 220 });
    expect(r.annualHours).toBe(4400);
  });

  it("annual cost = annual hours × hourly cost", () => {
    const r = computeProcessBaseline({ ...BASE, employeeCount: 2, dailyProcessHours: 1, workingDaysPerYear: 250, loadedHourlyCost: 60 });
    expect(r.annualCost).toBe(2 * 1 * 250 * 60);
  });
});

// ── Automation benefits ───────────────────────────────────────────────────────

describe("computeAutomationBenefits", () => {
  it("financial savings ≤ economic value net", () => {
    const baseline = computeProcessBaseline(BASE);
    const b = computeAutomationBenefits(BASE, baseline);
    expect(b.financialSavings).toBeLessThanOrEqual(b.economicValueNet);
  });

  it("recovered hours cannot exceed automatable portion", () => {
    const baseline = computeProcessBaseline(BASE);
    const b = computeAutomationBenefits(BASE, baseline);
    const maxRecoverable = baseline.annualHours * (BASE.automatablePercent / 100);
    expect(b.recoverableHoursGross).toBeLessThanOrEqual(maxRecoverable + 0.001);
  });

  it("100% supervision rate → no net recovered hours", () => {
    const baseline = computeProcessBaseline(BASE);
    const b = computeAutomationBenefits({ ...BASE, supervisionRate: 100 }, baseline);
    expect(b.recoverableHoursNet).toBeCloseTo(0);
  });

  it("0% automatable → all benefits are zero", () => {
    const baseline = computeProcessBaseline(BASE);
    const b = computeAutomationBenefits({ ...BASE, automatablePercent: 0 }, baseline);
    expect(b.financialSavings).toBe(0);
    expect(b.economicValueNet).toBe(0);
  });
});

// ── Financial metrics ─────────────────────────────────────────────────────────

describe("computeTCO", () => {
  it("TCO = implementation + monthly × months", () => {
    expect(computeTCO(10_000, 500, 36)).toBe(28_000);
  });
  it("zero monthly cost → TCO = implementation cost", () => {
    expect(computeTCO(5_000, 0, 24)).toBe(5_000);
  });
});

describe("computeROI", () => {
  it("positive net benefit → positive ROI", () => {
    const r = computeROI(10_000, 5_000);
    expect(r.status).toBe("valid");
    expect(r.value).toBe(200);
  });
  it("zero cost → not_applicable", () => {
    expect(computeROI(1000, 0).status).toBe("not_applicable");
  });
  it("negative net benefit → negative ROI", () => {
    expect(computeROI(-2_000, 5_000).value).toBe(-40);
  });
});

describe("computeNPV", () => {
  it("all zero cash flows → NPV = 0", () => {
    expect(computeNPV([0, 0, 0, 0], 10)).toBeCloseTo(0);
  });
  it("month-0 cash flow not discounted", () => {
    const npv = computeNPV([-1000, 0, 0], 10);
    expect(npv).toBeCloseTo(-1000);
  });
  it("positive future flows → NPV > initial investment", () => {
    const flows = [-1000, ...Array(36).fill(100)];
    expect(computeNPV(flows, 0)).toBeCloseTo(-1000 + 100 * 36);
  });
});

describe("computePayback", () => {
  it("immediate break-even at month 0", () => {
    expect(computePayback([1000, 100]).value).toBe(0);
  });
  it("never breaks even → not_reached", () => {
    expect(computePayback([-1000, -100, -100]).status).toBe("not_reached");
  });
  it("breaks even between months → interpolated value", () => {
    const r = computePayback([-1000, 500, 500, 500]);
    expect(r.status).toBe("valid");
    expect(r.value).toBeGreaterThan(1);
    expect(r.value).toBeLessThan(3);
  });
});

describe("computeIRR", () => {
  it("all positive → not_applicable", () => {
    expect(computeIRR([100, 200, 300]).status).toBe("not_applicable");
  });
  it("classic project → converges", () => {
    const r = computeIRR([-1000, ...Array(24).fill(60)]);
    expect(r.status).toBe("valid");
    expect(r.value).toBeGreaterThan(0);
  });
});

// ── Full simulation ───────────────────────────────────────────────────────────

describe("runSimulation", () => {
  it("produces all required fields", () => {
    const result = runSimulation(BASE);
    expect(result.schemaVersion).toBe(1);
    expect(result.calculationVersion).toBe("2.0.0");
    expect(result.baseline).toBeDefined();
    expect(result.benefits).toBeDefined();
    expect(result.metrics).toBeDefined();
    expect(result.cashFlows).toHaveLength(BASE.horizon + 1);
    expect(result.scenarios).toHaveLength(3);
  });

  it("optimistic ROI > realistic ROI > pessimistic ROI", () => {
    const result = runSimulation(BASE);
    const [pess, real, opt] = result.scenarios;
    if (
      pess.roiFinancial.status === "valid" &&
      real.roiFinancial.status === "valid" &&
      opt.roiFinancial.status === "valid"
    ) {
      expect(opt.roiFinancial.value).toBeGreaterThan(real.roiFinancial.value);
      expect(real.roiFinancial.value).toBeGreaterThan(pess.roiFinancial.value);
    }
  });

  it("currency preserved", () => {
    const result = runSimulation({ ...BASE, currency: "XAF" });
    expect(result.currency).toBe("XAF");
  });

  it("zero investment → tco = monthly cost only", () => {
    const result = runSimulation({ ...BASE, implementationCost: 0, monthlyRunCost: 100 });
    expect(result.metrics.tco).toBeCloseTo(100 * BASE.horizon);
  });

  it("cash flows: month 0 has no benefits", () => {
    const result = runSimulation(BASE);
    expect(result.cashFlows[0].financialBenefit).toBe(0);
    expect(result.cashFlows[0].investmentCost).toBe(BASE.implementationCost);
  });

  it("adoption before deployment month is zero", () => {
    const result = runSimulation({ ...BASE, deploymentMonth: 6 });
    for (let t = 0; t < 6; t++) {
      expect(result.cashFlows[t].adoptionFactor).toBe(0);
    }
  });
});
