import type { QuickModeInput } from "../types";
import { QUICK_MODE_DEFAULTS } from "./defaults";

export interface SimulatorTemplate {
  id: string;
  label: { fr: string; en: string };
  icon: string;
  description: { fr: string; en: string };
  input: Partial<QuickModeInput>;
}

export const SIMULATOR_TEMPLATES: SimulatorTemplate[] = [
  {
    id: "rh-paie",
    label: { fr: "RH / Paie", en: "HR / Payroll" },
    icon: "👥",
    description: { fr: "Traitement des fiches de paie, onboarding, gestion des congés", en: "Payslip processing, onboarding, leave management" },
    input: { employeeCount: 3, dailyProcessHours: 3, loadedHourlyCost: 48, automatablePercent: 75, implementationCost: 8_000, monthlyRunCost: 350 },
  },
  {
    id: "comptabilite",
    label: { fr: "Comptabilité", en: "Accounting" },
    icon: "🧾",
    description: { fr: "Rapprochement bancaire, saisie comptable, relances clients", en: "Bank reconciliation, data entry, invoice follow-up" },
    input: { employeeCount: 5, dailyProcessHours: 2, loadedHourlyCost: 52, automatablePercent: 65, implementationCost: 12_000, monthlyRunCost: 500 },
  },
  {
    id: "support-client",
    label: { fr: "Support client", en: "Customer support" },
    icon: "🎧",
    description: { fr: "Réponses FAQ, qualification tickets, envoi de réponses types", en: "FAQ responses, ticket routing, canned response dispatch" },
    input: { employeeCount: 8, dailyProcessHours: 4, loadedHourlyCost: 32, automatablePercent: 80, implementationCost: 15_000, monthlyRunCost: 600 },
  },
  {
    id: "logistique",
    label: { fr: "Logistique", en: "Logistics" },
    icon: "📦",
    description: { fr: "Suivi commandes, mise à jour stocks, génération bons de livraison", en: "Order tracking, inventory update, delivery note generation" },
    input: { employeeCount: 10, dailyProcessHours: 1.5, loadedHourlyCost: 30, automatablePercent: 60, implementationCost: 10_000, monthlyRunCost: 400 },
  },
  {
    id: "commercial",
    label: { fr: "CRM / Commercial", en: "CRM / Sales" },
    icon: "📊",
    description: { fr: "Mise à jour CRM, qualification leads, envoi de propositions types", en: "CRM updates, lead scoring, proposal generation" },
    input: { employeeCount: 4, dailyProcessHours: 2.5, loadedHourlyCost: 56, automatablePercent: 55, implementationCost: 9_000, monthlyRunCost: 420 },
  },
];

export function applyTemplate(template: SimulatorTemplate): QuickModeInput {
  return { ...QUICK_MODE_DEFAULTS, ...template.input };
}
