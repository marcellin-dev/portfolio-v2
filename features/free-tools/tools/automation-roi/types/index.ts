export type SimulationMode = "quick" | "advanced" | "consultant";

// ── Advanced Mode ─────────────────────────────────────────────────────────────

export interface AdvancedProcess {
  id: string;
  name: string;
  employeeCount: number;
  dailyProcessHours: number;
  loadedHourlyCost: number;
  workingDaysPerYear: number;
  automatablePercent: number;
  adoptionRate: number;
  supervisionRate: number;
  deploymentMonth: number;
}

export interface CostBreakdown {
  licenseCost: number;
  developmentCost: number;
  infrastructureCost: number;
  trainingCost: number;
  changeManagementCost: number;
  contingencyPercent: number; // 0–50 — applied as a % buffer on total above
}

export interface AdvancedModeInput {
  processes: AdvancedProcess[];
  costs: CostBreakdown;
  monthlyRunCost: number;
  currency: Currency;
  horizon: SimulationHorizon;
  discountRate: number;
  financialRealizationRate: number;
}
export type AdoptionModel = "immediate" | "linear" | "progressive";
export type ScenarioType = "pessimistic" | "realistic" | "optimistic" | "custom";
export type SimulationHorizon = 12 | 24 | 36 | 48 | 60;

export type Currency =
  | "EUR" | "USD" | "XAF" | "XOF" | "CAD"
  | "GBP" | "CHF" | "NGN" | "ZAR" | "MAD" | "GHS" | "KES";

// ── Input ─────────────────────────────────────────────────────────────────────

export interface QuickModeInput {
  // Baseline
  employeeCount: number;
  dailyProcessHours: number;
  loadedHourlyCost: number;
  workingDaysPerYear: number;

  // Automation assumptions
  automatablePercent: number;    // 0–100
  adoptionRate: number;          // 0–100 (% of automatable actually adopted)
  supervisionRate: number;       // 0–50 (% of recovered hours still supervised)
  deploymentMonth: number;       // 1–24 (months before go-live)

  // Investment
  implementationCost: number;
  monthlyRunCost: number;
  currency: Currency;

  // Financial assumptions
  horizon: SimulationHorizon;
  discountRate: number;             // annual %, 0–50
  financialRealizationRate: number; // 0–100: % of economic value = real cash savings
}

// ── Computed intermediate ──────────────────────────────────────────────────────

export interface ProcessBaseline {
  annualHours: number;
  annualCost: number;
}

export interface AutomationBenefits {
  recoverableHoursGross: number;    // before supervision
  supervisedHours: number;
  recoverableHoursNet: number;      // usable recovered time
  economicValueGross: number;       // full value of gross recoverable time
  economicValueNet: number;         // after supervision deduction
  financialSavings: number;         // only real cash impact (realization rate applied)
  fteEquivalent: number;
}

// ── Monthly projection ────────────────────────────────────────────────────────

export interface MonthlyCashFlow {
  month: number;
  investmentCost: number;
  operatingCost: number;
  financialBenefit: number;
  economicBenefit: number;
  netFinancial: number;
  netEconomic: number;
  cumulativeFinancial: number;
  cumulativeEconomic: number;
  adoptionFactor: number;   // 0–1
  discountFactor: number;
}

// ── Financial metrics ─────────────────────────────────────────────────────────

export type IndicatorStatus = "valid" | "not_applicable" | "not_converged" | "not_reached";

export interface FinancialIndicator<T = number> {
  value: T;
  status: IndicatorStatus;
}

export interface FinancialMetrics {
  tco: number;
  totalFinancialBenefits: number;
  totalEconomicBenefits: number;
  netBenefitFinancial: number;
  netBenefitEconomic: number;
  roiFinancial: FinancialIndicator;
  roiEconomic: FinancialIndicator;
  npvFinancial: number;
  npvEconomic: number;
  irrAnnual: FinancialIndicator;
  paybackMonths: FinancialIndicator;
  bcrFinancial: FinancialIndicator;
  horizon: SimulationHorizon;
}

// ── Scenarios ─────────────────────────────────────────────────────────────────

export interface ScenarioResult {
  type: ScenarioType;
  label: { fr: string; en: string };
  tco: number;
  netBenefitFinancial: number;
  roiFinancial: FinancialIndicator;
  npvFinancial: number;
  paybackMonths: FinancialIndicator;
}

// ── Main result ───────────────────────────────────────────────────────────────

export interface SimulationResult {
  mode: SimulationMode;
  schemaVersion: 1;
  calculationVersion: "2.0.0";
  input: QuickModeInput;
  baseline: ProcessBaseline;
  benefits: AutomationBenefits;
  metrics: FinancialMetrics;
  cashFlows: MonthlyCashFlow[];
  scenarios: ScenarioResult[];
  currency: Currency;
  computedAt: string;
}
