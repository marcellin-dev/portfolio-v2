import type { AdvancedModeInput, QuickModeInput } from "../types";
import { newProcess } from "../domain/process/multi-process";

export const QUICK_MODE_DEFAULTS: QuickModeInput = {
  employeeCount: 5,
  dailyProcessHours: 2,
  loadedHourlyCost: 45,
  workingDaysPerYear: 220,
  automatablePercent: 70,
  adoptionRate: 90,
  supervisionRate: 10,
  deploymentMonth: 3,
  implementationCost: 10_000,
  monthlyRunCost: 500,
  currency: "EUR",
  horizon: 36,
  discountRate: 8,
  financialRealizationRate: 40,
};

export const ANNUAL_WORKING_HOURS = 1_750; // reference for FTE calculation

export const ADVANCED_MODE_DEFAULTS: AdvancedModeInput = {
  processes: [
    newProcess({ name: "Saisie de données", employeeCount: 3, dailyProcessHours: 2 }),
  ],
  costs: {
    licenseCost: 3_000,
    developmentCost: 5_000,
    infrastructureCost: 1_000,
    trainingCost: 1_500,
    changeManagementCost: 1_000,
    contingencyPercent: 15,
  },
  monthlyRunCost: 400,
  currency: "EUR",
  horizon: 36,
  discountRate: 8,
  financialRealizationRate: 40,
};

export const SCENARIO_FACTORS = {
  pessimistic: {
    automatableMultiplier: 0.65,
    implementationMultiplier: 1.35,
    monthlyRunMultiplier: 1.25,
    deploymentDelay: 2,       // extra months
    realizationMultiplier: 0.70,
  },
  optimistic: {
    automatableMultiplier: 1.20,
    implementationMultiplier: 0.85,
    monthlyRunMultiplier: 0.85,
    deploymentDelay: 0,
    realizationMultiplier: 1.25,
  },
} as const;
