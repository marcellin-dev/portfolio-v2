export type Dimension =
  | "digitalization"
  | "data"
  | "processes"
  | "automation"
  | "infrastructure"
  | "skills"
  | "security"
  | "governance"
  | "strategy";

export interface Answer {
  value: number; // 1–4 scale
  label: string;
}

export interface Question {
  id: string;
  dimension: Dimension;
  weight: number; // relative importance within dimension
  fr: { text: string; answers: Answer[] };
  en: { text: string; answers: Answer[] };
}

const scale = (fr: [string, string, string, string], en: [string, string, string, string]): { fr: Answer[]; en: Answer[] } => ({
  fr: fr.map((label, i) => ({ value: i + 1, label })),
  en: en.map((label, i) => ({ value: i + 1, label })),
});

const likert = scale(
  ["Pas du tout", "Un peu", "Modérément", "Totalement"],
  ["Not at all", "A little", "Moderately", "Fully"]
);

export const questions: Question[] = [
  // Digitalization
  {
    id: "d1",
    dimension: "digitalization",
    weight: 1,
    fr: {
      text: "Vos processus métier clés sont-ils numérisés (sans papier, workflows numériques) ?",
      answers: likert.fr,
    },
    en: { text: "Are your key business processes digitized (paperless, digital workflows)?", answers: likert.en },
  },
  {
    id: "d2",
    dimension: "digitalization",
    weight: 1,
    fr: {
      text: "Utilisez-vous des outils SaaS intégrés pour gérer vos opérations (CRM, ERP, outils projet) ?",
      answers: likert.fr,
    },
    en: { text: "Do you use integrated SaaS tools to manage your operations (CRM, ERP, project tools)?", answers: likert.en },
  },

  // Data
  {
    id: "data1",
    dimension: "data",
    weight: 1.5,
    fr: {
      text: "Vos données métier sont-elles stockées de manière centralisée et structurée ?",
      answers: likert.fr,
    },
    en: { text: "Is your business data stored in a centralized, structured way?", answers: likert.en },
  },
  {
    id: "data2",
    dimension: "data",
    weight: 1.5,
    fr: {
      text: "Pouvez-vous interroger et exploiter vos données pour prendre des décisions ?",
      answers: likert.fr,
    },
    en: { text: "Can you query and leverage your data to make decisions?", answers: likert.en },
  },
  {
    id: "data3",
    dimension: "data",
    weight: 1,
    fr: {
      text: "La qualité de vos données est-elle suivie (sans doublons majeurs, champs obligatoires respectés) ?",
      answers: likert.fr,
    },
    en: { text: "Is your data quality monitored (no major duplicates, required fields respected)?", answers: likert.en },
  },

  // Processes
  {
    id: "p1",
    dimension: "processes",
    weight: 1,
    fr: {
      text: "Vos processus métier sont-ils documentés et reproductibles ?",
      answers: likert.fr,
    },
    en: { text: "Are your business processes documented and reproducible?", answers: likert.en },
  },
  {
    id: "p2",
    dimension: "processes",
    weight: 1,
    fr: {
      text: "Identifiez-vous des tâches répétitives à fort volume dans votre organisation ?",
      answers: likert.fr,
    },
    en: { text: "Do you identify high-volume repetitive tasks in your organization?", answers: likert.en },
  },

  // Automation
  {
    id: "a1",
    dimension: "automation",
    weight: 1,
    fr: {
      text: "Utilisez-vous déjà des automatisations simples (macros, Zapier, scripts) ?",
      answers: likert.fr,
    },
    en: { text: "Do you already use simple automations (macros, Zapier, scripts)?", answers: likert.en },
  },
  {
    id: "a2",
    dimension: "automation",
    weight: 1,
    fr: {
      text: "Vos équipes sont-elles à l'aise avec l'idée de déléguer des tâches à des outils automatisés ?",
      answers: likert.fr,
    },
    en: { text: "Are your teams comfortable with the idea of delegating tasks to automated tools?", answers: likert.en },
  },

  // Infrastructure
  {
    id: "i1",
    dimension: "infrastructure",
    weight: 1,
    fr: {
      text: "Vos systèmes disposent-ils d'API ou de connecteurs pour s'intégrer à d'autres outils ?",
      answers: likert.fr,
    },
    en: { text: "Do your systems have APIs or connectors to integrate with other tools?", answers: likert.en },
  },
  {
    id: "i2",
    dimension: "infrastructure",
    weight: 1,
    fr: {
      text: "Votre infrastructure technique est-elle maintenue à jour et stable ?",
      answers: likert.fr,
    },
    en: { text: "Is your technical infrastructure maintained up to date and stable?", answers: likert.en },
  },

  // Skills
  {
    id: "s1",
    dimension: "skills",
    weight: 1,
    fr: {
      text: "Avez-vous des compétences techniques internes (développeurs, data analysts, ops) ?",
      answers: likert.fr,
    },
    en: { text: "Do you have internal technical skills (developers, data analysts, ops)?", answers: likert.en },
  },
  {
    id: "s2",
    dimension: "skills",
    weight: 1,
    fr: {
      text: "Vos équipes non-techniques sont-elles sensibilisées aux enjeux de l'IA et de l'automatisation ?",
      answers: likert.fr,
    },
    en: { text: "Are your non-technical teams aware of AI and automation challenges?", answers: likert.en },
  },

  // Security
  {
    id: "sec1",
    dimension: "security",
    weight: 1,
    fr: {
      text: "Avez-vous une politique de gestion des accès et des données sensibles ?",
      answers: likert.fr,
    },
    en: { text: "Do you have a policy for managing access and sensitive data?", answers: likert.en },
  },

  // Governance
  {
    id: "g1",
    dimension: "governance",
    weight: 1,
    fr: {
      text: "Existe-t-il un processus de validation avant d'adopter de nouveaux outils numériques ?",
      answers: likert.fr,
    },
    en: { text: "Is there a validation process before adopting new digital tools?", answers: likert.en },
  },

  // Strategy
  {
    id: "str1",
    dimension: "strategy",
    weight: 1.5,
    fr: {
      text: "La direction est-elle engagée dans une démarche de transformation numérique ou d'IA ?",
      answers: likert.fr,
    },
    en: { text: "Is leadership committed to a digital transformation or AI initiative?", answers: likert.en },
  },
  {
    id: "str2",
    dimension: "strategy",
    weight: 1,
    fr: {
      text: "Avez-vous un budget ou une roadmap dédiés à la transformation numérique ?",
      answers: likert.fr,
    },
    en: { text: "Do you have a budget or roadmap dedicated to digital transformation?", answers: likert.en },
  },
];

export const DIMENSION_LABELS: Record<Dimension, { fr: string; en: string }> = {
  digitalization: { fr: "Digitalisation", en: "Digitalization" },
  data: { fr: "Données", en: "Data" },
  processes: { fr: "Processus métiers", en: "Business Processes" },
  automation: { fr: "Automatisation", en: "Automation" },
  infrastructure: { fr: "Infrastructure", en: "Infrastructure" },
  skills: { fr: "Compétences", en: "Skills" },
  security: { fr: "Sécurité", en: "Security" },
  governance: { fr: "Gouvernance", en: "Governance" },
  strategy: { fr: "Stratégie IA", en: "AI Strategy" },
};
