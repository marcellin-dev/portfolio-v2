import type { ToolDefinition } from "@/features/free-tools/types";
import { registerTool } from "@/features/free-tools/registry/registry";
import AutomationRoiCalculator from "./components/AutomationRoiCalculator";

const automationRoiTool: ToolDefinition = {
  id: "automation-roi",
  slug: "automation-roi",
  category: "calculator",
  icon: "📊",
  tags: ["roi", "automation", "finance", "productivity"],
  features: { exportPdf: false, share: true, saveLocally: false },
  version: "1.0.0",
  translations: {
    fr: {
      name: "Calculateur ROI Automatisation",
      description: "Évaluez le retour sur investissement de l'automatisation de vos processus répétitifs.",
      longDescription:
        "Simulez en quelques minutes la valeur économique de l'automatisation de vos tâches répétitives : coût des tâches actuelles, valeur du temps libéré, gain net estimé, délai de récupération et projections sur 36 mois.",
      seoTitle: "Calculateur ROI Automatisation | Simulez votre retour sur investissement",
      seoDescription:
        "Calculez gratuitement le ROI de l'automatisation de vos processus : gain en heures, valeur économique, délai de récupération. Résultats instantanés.",
    },
    en: {
      name: "Automation ROI Calculator",
      description: "Evaluate the return on investment of automating your repetitive processes.",
      longDescription:
        "Simulate in minutes the economic value of automating repetitive tasks: current task costs, freed-time value, estimated net gain, payback period and 36-month projections.",
      seoTitle: "Automation ROI Calculator | Simulate your return on investment",
      seoDescription:
        "Free ROI calculator for process automation: recovered hours, economic value, payback period. Instant results.",
    },
  },
  component: AutomationRoiCalculator,
};

registerTool(automationRoiTool);

export default automationRoiTool;
