import type { ToolDefinition } from "@/features/free-tools/types";
import { registerTool } from "@/features/free-tools/registry/registry";
import SimulatorShell from "./components/SimulatorShell";

const automationRoiTool: ToolDefinition = {
  id: "automation-roi",
  slug: "automation-roi",
  category: "calculator",
  icon: "📊",
  tags: ["roi", "automation", "finance", "productivity"],
  features: { exportPdf: false, share: true, saveLocally: false },
  fullWidth: true,
  version: "2.0.0",
  translations: {
    fr: {
      name: "Simulateur ROI Automatisation",
      description: "Calculez le ROI financier et économique de l'automatisation de vos processus — NPV, TRI, flux mensuel, scénarios.",
      longDescription:
        "Simulateur financier complet : ROI financier (trésorerie réelle) vs ROI économique (valeur pleine), NPV actualisé, TRI annualisé, délai de rentabilité, flux de trésorerie mensuel sur 60 mois, 3 scénarios (pessimiste/réaliste/optimiste). Aucune inscription, aucune donnée transmise au serveur.",
      seoTitle: "Simulateur ROI Automatisation | Analyse financière complète gratuite",
      seoDescription:
        "Simulez le ROI de l'automatisation : NPV, TRI, payback, flux mensuel, 3 scénarios. Résultats instantanés, aucune donnée envoyée.",
    },
    en: {
      name: "Automation ROI Simulator",
      description: "Calculate financial and economic ROI for process automation — NPV, IRR, monthly cash flows, scenarios.",
      longDescription:
        "Full financial simulator: Financial ROI (real cash savings) vs Economic ROI (full capacity value), discounted NPV, annualized IRR, payback period, monthly cash flows over 60 months, 3 scenarios (pessimistic/realistic/optimistic). No sign-up, no server-side data.",
      seoTitle: "Automation ROI Simulator | Free Full Financial Analysis",
      seoDescription:
        "Simulate automation ROI: NPV, IRR, payback, monthly cash flows, 3 scenarios. Instant results, nothing sent to server.",
    },
  },
  component: SimulatorShell,
};

registerTool(automationRoiTool);

export default automationRoiTool;
