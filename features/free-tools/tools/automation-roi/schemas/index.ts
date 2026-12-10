import { z } from "zod";

export const SUPPORTED_CURRENCIES = ["EUR", "USD", "XAF", "CAD", "GBP"] as const;
export type Currency = (typeof SUPPORTED_CURRENCIES)[number];

export const RoiInputSchema = z.object({
  employeeCount: z.number().int().min(1).max(10000),
  workDaysPerYear: z.number().int().min(100).max(365),
  dailyRepetitiveHours: z.number().min(0.1).max(24),
  hourlyLaborCost: z.number().min(0.01).max(10000),
  automatablePercentage: z.number().min(0).max(100),
  implementationCost: z.number().min(0).max(100_000_000),
  monthlyRunCost: z.number().min(0).max(100_000),
  currency: z.enum(SUPPORTED_CURRENCIES),
});

export type RoiInput = z.infer<typeof RoiInputSchema>;

export interface ScenarioResult {
  label: string;
  factor: number;
  netGain: number;
  roi: number;
  paybackMonths: number | null;
}

export interface RoiResult {
  annualRepetitiveCost: number;
  recoverableHoursPerYear: number;
  recoverableDaysPerYear: number;
  grossTimeValue: number;
  netGainYear1: number;
  roiPercent: number;
  paybackMonths: number | null;
  projections: { months: number; cumulative: number }[];
  scenarios: ScenarioResult[];
  isProfitable: boolean;
  currency: Currency;
}
