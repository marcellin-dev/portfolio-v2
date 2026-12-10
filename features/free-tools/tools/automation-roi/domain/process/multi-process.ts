import type { AdvancedModeInput, AdvancedProcess, QuickModeInput } from "../../types";

/** Compute the total implementation cost from the cost breakdown (with contingency). */
export function computeTotalImplementationCost(costs: AdvancedModeInput["costs"]): number {
  const base =
    costs.licenseCost +
    costs.developmentCost +
    costs.infrastructureCost +
    costs.trainingCost +
    costs.changeManagementCost;
  return base * (1 + costs.contingencyPercent / 100);
}

/**
 * Aggregate multiple processes into a single QuickModeInput equivalent.
 *
 * Strategy: weight each process by its annual hours share so the aggregate
 * preserves total cost and total recoverable time.
 */
export function aggregateProcesses(input: AdvancedModeInput): QuickModeInput {
  const { processes } = input;
  if (processes.length === 0) {
    return fallbackInput(input);
  }

  // Compute per-process annual hours
  const processHours = processes.map(
    (p) => p.employeeCount * p.dailyProcessHours * p.workingDaysPerYear
  );
  const totalHours = processHours.reduce((s, h) => s + h, 0);
  if (totalHours === 0) return fallbackInput(input);

  // Weighted-average helpers
  const wavg = (vals: number[]) =>
    vals.reduce((s, v, i) => s + v * processHours[i], 0) / totalHours;

  // Total employees & total cost per hour (weighted by hours)
  const totalEmployees = processes.reduce((s, p) => s + p.employeeCount, 0);
  const avgDailyHours = totalHours / (totalEmployees * processes[0].workingDaysPerYear);
  const avgHourlyCost = wavg(processes.map((p) => p.loadedHourlyCost));
  const avgWorkingDays = wavg(processes.map((p) => p.workingDaysPerYear));
  const avgAutomatable = wavg(processes.map((p) => p.automatablePercent));
  const avgAdoption = wavg(processes.map((p) => p.adoptionRate));
  const avgSupervision = wavg(processes.map((p) => p.supervisionRate));
  const latestDeployment = Math.max(...processes.map((p) => p.deploymentMonth));

  return {
    employeeCount: totalEmployees,
    dailyProcessHours: avgDailyHours,
    loadedHourlyCost: avgHourlyCost,
    workingDaysPerYear: Math.round(avgWorkingDays),
    automatablePercent: avgAutomatable,
    adoptionRate: avgAdoption,
    supervisionRate: avgSupervision,
    deploymentMonth: latestDeployment,
    implementationCost: computeTotalImplementationCost(input.costs),
    monthlyRunCost: input.monthlyRunCost,
    currency: input.currency,
    horizon: input.horizon,
    discountRate: input.discountRate,
    financialRealizationRate: input.financialRealizationRate,
  };
}

function fallbackInput(input: AdvancedModeInput): QuickModeInput {
  return {
    employeeCount: 1,
    dailyProcessHours: 0,
    loadedHourlyCost: 0,
    workingDaysPerYear: 220,
    automatablePercent: 0,
    adoptionRate: 90,
    supervisionRate: 10,
    deploymentMonth: 3,
    implementationCost: computeTotalImplementationCost(input.costs),
    monthlyRunCost: input.monthlyRunCost,
    currency: input.currency,
    horizon: input.horizon,
    discountRate: input.discountRate,
    financialRealizationRate: input.financialRealizationRate,
  };
}

/** Create a default process with a unique id */
export function newProcess(overrides?: Partial<AdvancedProcess>): AdvancedProcess {
  return {
    id: Math.random().toString(36).slice(2, 9),
    name: "",
    employeeCount: 3,
    dailyProcessHours: 2,
    loadedHourlyCost: 45,
    workingDaysPerYear: 220,
    automatablePercent: 70,
    adoptionRate: 90,
    supervisionRate: 10,
    deploymentMonth: 3,
    ...overrides,
  };
}
