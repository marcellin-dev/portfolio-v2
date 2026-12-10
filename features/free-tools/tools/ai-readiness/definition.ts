import type { ToolDefinition } from "@/features/free-tools/types";
import { registerTool } from "@/features/free-tools/registry/registry";
import AiReadinessAssessment from "./components/AiReadinessAssessment";

const aiReadinessTool: ToolDefinition = {
  id: "ai-readiness",
  slug: "ai-readiness",
  category: "assessment",
  icon: "🧠",
  tags: ["ai", "assessment", "strategy", "maturity"],
  features: { exportPdf: false, share: true, saveLocally: false },
  version: "1.0.0",
  translations: {
    fr: {
      name: "Diagnostic Maturité IA",
      description: "Évaluez la maturité IA de votre entreprise et obtenez une roadmap personnalisée.",
      longDescription:
        "17 questions réparties sur 9 dimensions pour évaluer votre préparation à l'IA : digitalisation, données, processus, compétences, infrastructure, gouvernance et stratégie. Résultats immédiats avec score, niveau de maturité et actions prioritaires.",
      seoTitle: "Diagnostic Maturité IA | Évaluez la préparation IA de votre entreprise",
      seoDescription:
        "Évaluez gratuitement la maturité IA de votre organisation : score sur 100, niveau de maturité, forces, faiblesses et roadmap à 90 jours.",
    },
    en: {
      name: "AI Readiness Assessment",
      description: "Assess your company's AI maturity and get a personalized roadmap.",
      longDescription:
        "17 questions across 9 dimensions to assess your AI readiness: digitalization, data, processes, skills, infrastructure, governance and strategy. Instant results with score, maturity level and priority actions.",
      seoTitle: "AI Readiness Assessment | Evaluate your company's AI preparedness",
      seoDescription:
        "Free AI maturity assessment: score out of 100, maturity level, strengths, weaknesses and 90-day roadmap.",
    },
  },
  component: AiReadinessAssessment,
};

registerTool(aiReadinessTool);

export default aiReadinessTool;
