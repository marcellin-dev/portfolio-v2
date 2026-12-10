import { questions, DIMENSION_LABELS } from "./questions";
import type { Dimension } from "./questions";

export type MaturityLevel = "initial" | "emerging" | "defined" | "managed" | "optimizing";

export interface DimensionScore {
  dimension: Dimension;
  labelFr: string;
  labelEn: string;
  score: number; // 0–100
  answeredCount: number;
  totalQuestions: number;
}

export interface AiReadinessResult {
  globalScore: number; // 0–100
  maturityLevel: MaturityLevel;
  dimensions: DimensionScore[];
  strengths: string[];
  weaknesses: string[];
  priorityActions: string[];
  roadmap: {
    days30: string[];
    days60: string[];
    days90: string[];
  };
}

export type Answers = Record<string, number>; // questionId → value (1–4)

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function computeDimensionScore(dimension: Dimension, answers: Answers): DimensionScore {
  const dimensionQuestions = questions.filter((q) => q.dimension === dimension);
  let weightedSum = 0;
  let totalWeight = 0;
  let answeredCount = 0;

  for (const q of dimensionQuestions) {
    const answer = answers[q.id];
    if (answer !== undefined) {
      // Normalize 1–4 scale to 0–100
      const normalized = ((answer - 1) / 3) * 100;
      weightedSum += normalized * q.weight;
      totalWeight += q.weight;
      answeredCount++;
    }
  }

  const score = totalWeight > 0 ? clamp(weightedSum / totalWeight, 0, 100) : 0;

  return {
    dimension,
    labelFr: DIMENSION_LABELS[dimension].fr,
    labelEn: DIMENSION_LABELS[dimension].en,
    score: Math.round(score),
    answeredCount,
    totalQuestions: dimensionQuestions.length,
  };
}

function computeGlobalScore(dimensionScores: DimensionScore[]): number {
  if (dimensionScores.length === 0) return 0;
  const avg = dimensionScores.reduce((acc, d) => acc + d.score, 0) / dimensionScores.length;
  return Math.round(avg);
}

function getMaturityLevel(score: number): MaturityLevel {
  if (score < 20) return "initial";
  if (score < 40) return "emerging";
  if (score < 60) return "defined";
  if (score < 80) return "managed";
  return "optimizing";
}

function getStrengths(dimensions: DimensionScore[], locale: "fr" | "en"): string[] {
  return dimensions
    .filter((d) => d.score >= 60)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((d) => (locale === "fr" ? d.labelFr : d.labelEn));
}

function getWeaknesses(dimensions: DimensionScore[], locale: "fr" | "en"): string[] {
  return dimensions
    .filter((d) => d.score < 40)
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((d) => (locale === "fr" ? d.labelFr : d.labelEn));
}

const PRIORITY_ACTIONS: Record<
  Dimension,
  { fr: string; en: string; threshold: number }
> = {
  digitalization: {
    fr: "Numériser les processus manuels restants avant d'envisager l'IA.",
    en: "Digitize remaining manual processes before considering AI.",
    threshold: 50,
  },
  data: {
    fr: "Centraliser et structurer vos données dans un entrepôt accessible.",
    en: "Centralize and structure your data in an accessible warehouse.",
    threshold: 50,
  },
  processes: {
    fr: "Documenter et standardiser vos processus clés.",
    en: "Document and standardize your key processes.",
    threshold: 40,
  },
  automation: {
    fr: "Identifier et automatiser les tâches les plus répétitives avec des outils no-code.",
    en: "Identify and automate the most repetitive tasks with no-code tools.",
    threshold: 50,
  },
  infrastructure: {
    fr: "Vérifier la compatibilité API de vos outils et prioriser les connecteurs manquants.",
    en: "Check API compatibility of your tools and prioritize missing connectors.",
    threshold: 50,
  },
  skills: {
    fr: "Former une équipe référente sur l'IA et l'automatisation.",
    en: "Train a reference team on AI and automation.",
    threshold: 40,
  },
  security: {
    fr: "Mettre en place une politique de gestion des données et des accès.",
    en: "Implement a data and access management policy.",
    threshold: 50,
  },
  governance: {
    fr: "Définir un processus de sélection et d'adoption des nouveaux outils.",
    en: "Define a selection and adoption process for new tools.",
    threshold: 40,
  },
  strategy: {
    fr: "Aligner la direction sur une vision IA claire et budgétée.",
    en: "Align leadership on a clear, budgeted AI vision.",
    threshold: 50,
  },
};

function getPriorityActions(dimensions: DimensionScore[], locale: "fr" | "en"): string[] {
  return dimensions
    .filter((d) => {
      const config = PRIORITY_ACTIONS[d.dimension];
      return d.score < config.threshold;
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, 4)
    .map((d) => (locale === "fr" ? PRIORITY_ACTIONS[d.dimension].fr : PRIORITY_ACTIONS[d.dimension].en));
}

const ROADMAP: Record<"fr" | "en", { days30: string[]; days60: string[]; days90: string[] }> = {
  fr: {
    days30: [
      "Inventorier vos outils actuels et leurs capacités d'intégration",
      "Identifier les 3 processus les plus chronophages",
      "Évaluer la qualité et la centralisation de vos données",
    ],
    days60: [
      "Mettre en place un premier flux automatisé (Zapier, Make, n8n)",
      "Former l'équipe aux concepts de base de l'IA et du prompt engineering",
      "Définir un cas d'usage pilote avec des métriques de succès claires",
    ],
    days90: [
      "Lancer le pilote IA et mesurer l'impact",
      "Documenter les apprentissages et ajuster la roadmap",
      "Présenter les résultats à la direction pour arbitrage budgétaire",
    ],
  },
  en: {
    days30: [
      "Inventory your current tools and their integration capabilities",
      "Identify the 3 most time-consuming processes",
      "Assess data quality and centralization",
    ],
    days60: [
      "Set up a first automated workflow (Zapier, Make, n8n)",
      "Train the team on basic AI concepts and prompt engineering",
      "Define a pilot use case with clear success metrics",
    ],
    days90: [
      "Launch the AI pilot and measure impact",
      "Document learnings and adjust the roadmap",
      "Present results to leadership for budget arbitration",
    ],
  },
};

export function computeAiReadinessResult(answers: Answers, locale: "fr" | "en" = "fr"): AiReadinessResult {
  const allDimensions: Dimension[] = [
    "digitalization", "data", "processes", "automation",
    "infrastructure", "skills", "security", "governance", "strategy",
  ];

  const dimensions = allDimensions.map((d) => computeDimensionScore(d, answers));
  const globalScore = computeGlobalScore(dimensions);
  const maturityLevel = getMaturityLevel(globalScore);

  return {
    globalScore,
    maturityLevel,
    dimensions,
    strengths: getStrengths(dimensions, locale),
    weaknesses: getWeaknesses(dimensions, locale),
    priorityActions: getPriorityActions(dimensions, locale),
    roadmap: ROADMAP[locale],
  };
}

export const MATURITY_LABELS: Record<MaturityLevel, { fr: string; en: string; color: string }> = {
  initial: { fr: "Initial", en: "Initial", color: "text-terracotta" },
  emerging: { fr: "Émergent", en: "Emerging", color: "text-terracotta" },
  defined: { fr: "Défini", en: "Defined", color: "text-forest-dark" },
  managed: { fr: "Maîtrisé", en: "Managed", color: "text-forest" },
  optimizing: { fr: "Optimisé", en: "Optimizing", color: "text-forest" },
};
