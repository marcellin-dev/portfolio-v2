import { z } from "zod";
import type { Currency, SimulationHorizon } from "../types";

const CURRENCIES: [Currency, ...Currency[]] = [
  "EUR", "USD", "GBP", "CHF", "CAD",
  "XAF", "XOF", "MAD", "NGN", "ZAR", "GHS", "KES",
];

const HORIZONS: [SimulationHorizon, ...SimulationHorizon[]] = [12, 24, 36, 48, 60];

export const QuickInputSchema = z.object({
  employeeCount:            z.number().int().min(1).max(100_000),
  dailyProcessHours:        z.number().min(0.1).max(24),
  loadedHourlyCost:         z.number().min(0.01).max(100_000),
  workingDaysPerYear:       z.number().int().min(50).max(365),
  automatablePercent:       z.number().min(1).max(100),
  adoptionRate:             z.number().min(10).max(100),
  supervisionRate:          z.number().min(0).max(50),
  deploymentMonth:          z.number().int().min(1).max(24),
  implementationCost:       z.number().min(0).max(1_000_000_000),
  monthlyRunCost:           z.number().min(0).max(10_000_000),
  currency:                 z.enum(CURRENCIES),
  horizon:                  z.union(HORIZONS.map((h) => z.literal(h)) as [z.ZodLiteral<12>, ...z.ZodLiteral<SimulationHorizon>[]]),
  discountRate:             z.number().min(0).max(50),
  financialRealizationRate: z.number().min(0).max(100),
});

export type QuickInputFormData = z.infer<typeof QuickInputSchema>;
