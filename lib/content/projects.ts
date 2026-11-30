import type { Locale } from "@/lib/i18n";

export type ProjectCategory = "ai" | "fintech" | "enterprise" | "mobile" | "web" | "devops";
export type LinkKind = "playstore" | "appstore" | "web";

export interface ProjectLink {
  label: string;
  url: string;
  kind: LinkKind;
}

export const CATEGORY_LABELS: Record<ProjectCategory, { fr: string; en: string }> = {
  ai: { fr: "IA appliquée", en: "Applied AI" },
  fintech: { fr: "Fintech", en: "Fintech" },
  mobile: { fr: "Mobile", en: "Mobile" },
  web: { fr: "Web", en: "Web" },
  enterprise: { fr: "Outils métier", en: "Business tools" },
  devops: { fr: "DevOps", en: "DevOps" },
};

export function getCategoryLabel(cat: ProjectCategory, locale: Locale): string {
  return CATEGORY_LABELS[cat][locale];
}

export interface Project {
  slug: string;
  featured: boolean;
  categories: ProjectCategory[];
  imageKey?: string | null;
  title: { fr: string; en: string };
  summary: { fr: string; en: string };
  role?: { fr: string; en: string }; // omis quand non confirmé publiquement
  context: { fr: string; en: string };
  achievements: { fr: string[]; en: string[] };
  technologies: string[];
  results?: { fr: string[]; en: string[] };
  links?: ProjectLink[];
}

export const projects: Project[] = [
  // ── Featured ──────────────────────────────────────────────────────────────

  {
    slug: "freemopay",
    featured: true,
    categories: ["fintech", "mobile"],
    imageKey: "freemopay",
    title: {
      fr: "FreemoPay — Ingénierie des paiements",
      en: "FreemoPay — Payment Engineering",
    },
    summary: {
      fr: "Rôle de Head of Engineering chez FreemoPay / Freemo Solutions SARL : pilotage de l'équipe technique, architecture microservices, intégrations de paiement et exploitation des systèmes. Application mobile disponible sur Play Store et App Store.",
      en: "Head of Engineering at FreemoPay / Freemo Solutions SARL: engineering team leadership, microservices architecture, payment integrations, and system operations. Mobile app available on Play Store and App Store.",
    },
    role: {
      fr: "Head of Engineering — coordination de l'équipe, décisions techniques, supervision des intégrations et de la production.",
      en: "Head of Engineering — team coordination, technical decisions, oversight of integrations and production.",
    },
    context: {
      fr: "FreemoPay est une solution de paiement et d'épargne collective au Cameroun. L'application mobile (disponible sur Play Store et App Store) permet aux utilisateurs de gérer leurs tontines, cotisations et épargne de groupe. L'équipe technique intègre plusieurs opérateurs Mobile Money et déploie les services en production.",
      en: "FreemoPay is a payment and collective savings solution in Cameroon. The mobile app (available on Play Store and App Store) lets users manage their tontines, contributions, and group savings. The engineering team integrates multiple Mobile Money operators and deploys services in production.",
    },
    achievements: {
      fr: [
        "Pilotage de l'équipe technique et des projets d'intégration de solutions de paiement.",
        "Architecture microservices avec gRPC, BullMQ et RabbitMQ pour les flux de paiement.",
        "Coordination des partenaires techniques, contribution à la sécurité et à la fiabilité des transactions.",
        "Supervision des serveurs, gestion des incidents, amélioration des processus opérationnels.",
        "Configuration et exploitation des VPS ; pipelines Jenkins pour le déploiement continu.",
        "Coordination et contribution au développement de l'application mobile (Play Store & App Store) : groupes d'épargne, suivi des cotisations et rappels automatiques.",
      ],
      en: [
        "Led the engineering team and payment integration projects.",
        "Microservices architecture with gRPC, BullMQ, and RabbitMQ for payment flows.",
        "Coordinated technical partners, contributed to transaction security and reliability.",
        "Oversaw servers, managed incidents, improved operational processes.",
        "VPS configuration and operations; Jenkins pipelines for continuous deployment.",
        "Coordinated and contributed to mobile app development (Play Store & App Store): group savings, contribution tracking, and automatic reminders.",
      ],
    },
    technologies: ["Node.js", "NestJS", "gRPC", "BullMQ", "RabbitMQ", "PostgreSQL", "Docker", "Nginx", "Jenkins"],
    results: { fr: [], en: [] },
    links: [
      {
        label: "Google Play",
        url: "https://play.google.com/store/apps/details?id=com.freemopay.freemoapp&hl=fr",
        kind: "playstore",
      },
      {
        label: "App Store",
        url: "https://apps.apple.com/cm/app/freemopay/id6746784756",
        kind: "appstore",
      },
    ],
  },

  {
    slug: "farmup",
    featured: true,
    categories: ["enterprise", "web"],
    imageKey: null,
    title: {
      fr: "FarmUp — Gestion d'élevage",
      en: "FarmUp — Livestock Management",
    },
    summary: {
      fr: "Application web métier pour les éleveurs africains : suivi des bandes, santé animale, stocks et tableau de bord financier par cycle d'élevage.",
      en: "Business web app for African livestock farmers: flock tracking, animal health records, inventory management, and per-cycle financial dashboard.",
    },
    context: {
      fr: "FarmUp accompagne les éleveurs dans la gestion quotidienne de leurs exploitations : suivi des cycles d'élevage, mortalité, poids, historique sanitaire, stocks de provende et de médicaments, suivi financier.",
      en: "FarmUp supports farmers in daily farm management: livestock cycle tracking, mortality, weight, health history, feed and medicine stock, and financial monitoring.",
    },
    achievements: {
      fr: [
        "Journal quotidien par bande : mortalité, poids et historique sanitaire.",
        "Stocks de provende et de médicaments avec alertes de réapprovisionnement.",
        "Tableau de bord financier : revenus, dépenses, marge et rentabilité par cycle.",
        "Calendrier des cycles d'élevage et alertes opérationnelles.",
        "Accès depuis un navigateur, sans installation.",
      ],
      en: [
        "Daily flock journal: mortality, weight, and health history.",
        "Feed and medicine stock management with reorder alerts.",
        "Financial dashboard: revenues, expenses, margin, and per-cycle profitability.",
        "Livestock cycle calendar and operational alerts.",
        "Browser-based access, no installation required.",
      ],
    },
    technologies: [],
    links: [
      { label: "farmup.app", url: "https://farmup.app/fr", kind: "web" },
    ],
  },

  {
    slug: "melo",
    featured: true,
    categories: ["ai", "web"],
    imageKey: null,
    title: {
      fr: "MELO — Chansons personnalisées par IA",
      en: "MELO — AI-generated Personalized Songs",
    },
    summary: {
      fr: "Création de chansons personnalisées à partir d'une occasion, d'un destinataire, de souvenirs et d'un style musical — avec validation des paroles et génération audio asynchrone.",
      en: "Create personalized songs from an occasion, recipient, memories, and music style — with lyrics validation and asynchronous audio generation.",
    },
    context: {
      fr: "MELO génère une chanson sur-mesure à partir d'une occasion (anniversaire, mariage, réussite…) et d'un style musical (Afrobeat, Amapiano, R&B, gospel, acoustique, reggae…). L'utilisateur valide ou régénère les paroles avant la production audio.",
      en: "MELO generates a custom song from an occasion (birthday, wedding, achievement…) and a musical style (Afrobeat, Amapiano, R&B, gospel, acoustic, reggae…). The user validates or regenerates lyrics before audio production.",
    },
    achievements: {
      fr: [
        "Parcours de création : occasion, destinataire, souvenirs et style musical.",
        "Génération et validation ou régénération des paroles avant la production audio.",
        "Extrait gratuit de 45 secondes ; déblocage de la chanson complète via crédits.",
        "Bibliothèque personnelle, téléchargement MP3 et partage par lien sans compte requis.",
        "Système de crédits et de coupons.",
      ],
      en: [
        "Creation flow: occasion, recipient, memories, and music style.",
        "Lyrics generation then validation or regeneration before audio production.",
        "Free 45-second preview; unlock full song via credits.",
        "Personal library, MP3 download, and shareable link without requiring an account.",
        "Credit and coupon system.",
      ],
    },
    technologies: [],
    links: [
      { label: "melo.lasolutions.net", url: "https://melo.lasolutions.net/fr", kind: "web" },
    ],
  },

  {
    slug: "getkado",
    featured: true,
    categories: ["enterprise", "web"],
    imageKey: null,
    title: {
      fr: "GetKado — Fidélisation des commerces",
      en: "GetKado — Merchant Loyalty",
    },
    summary: {
      fr: "Outil de fidélisation pour les commerces : cartes physiques personnalisées, attribution de points en caisse, campagnes WhatsApp automatisées et tableau de bord.",
      en: "Loyalty tool for merchants: personalized physical cards, in-store point attribution, automated WhatsApp campaigns, and dashboard.",
    },
    context: {
      fr: "GetKado propose aux commerçants un système de cartes de fidélité physiques avec scan en caisse pour attribuer des points, des récompenses, des campagnes WhatsApp et un fonctionnement hors ligne avec synchronisation à la reconnexion.",
      en: "GetKado gives merchants a physical loyalty card system with checkout scanning for point attribution, rewards, WhatsApp campaigns, and offline functionality with sync on reconnect.",
    },
    achievements: {
      fr: [
        "Cartes de fidélité physiques personnalisées et scan en caisse pour l'attribution des points.",
        "Récompenses, cartes cadeaux et fonctions de gamification.",
        "Campagnes WhatsApp automatisées pour les relances clients.",
        "Fonctionnement hors ligne avec synchronisation à la reconnexion.",
        "Tableau de bord : suivi des points de vente, caissiers et volumes de cartes.",
      ],
      en: [
        "Personalized physical loyalty cards with checkout scanning for point attribution.",
        "Rewards, gift cards, and gamification features.",
        "Automated WhatsApp campaigns for customer re-engagement.",
        "Offline functionality with sync on reconnect.",
        "Dashboard: tracking points of sale, cashiers, and card volumes.",
      ],
    },
    technologies: [],
    links: [
      { label: "getkado.net", url: "https://getkado.net/", kind: "web" },
    ],
  },

  // ── Catalogue ─────────────────────────────────────────────────────────────

  {
    slug: "assistant-whatsapp-calendar",
    featured: false,
    categories: ["ai"],
    imageKey: null,
    title: {
      fr: "Assistant WhatsApp & Google Calendar",
      en: "WhatsApp & Google Calendar Assistant",
    },
    summary: {
      fr: "Automatisation conversationnelle : un assistant WhatsApp capable de lire et créer des événements Google Calendar via le tool calling d'un LLM.",
      en: "Conversational automation: a WhatsApp assistant capable of reading and creating Google Calendar events via LLM tool calling.",
    },
    role: {
      fr: "Conception et développement fullstack — architecture, intégration LLM, registre d'outils, webhooks.",
      en: "Full-stack design and development — architecture, LLM integration, tool registry, webhooks.",
    },
    context: {
      fr: "Projet de démonstration et d'exploration technique illustrant l'intégration d'un LLM à des outils métier réels via le protocole de tool calling. Non déployé en production à date.",
      en: "Technical exploration project illustrating LLM integration with real business tools via tool calling. Not deployed in production at this date.",
    },
    achievements: {
      fr: [
        "Architecture NestJS modulaire avec registre d'outils extensible et découverte automatique.",
        "Intégration de l'API OpenAI avec définition des outils (function calling) pour la lecture et la création d'événements Calendar.",
        "Gestion des webhooks WhatsApp Business : réception, validation de signature, dispatch.",
        "Persistence Prisma / PostgreSQL pour le contexte conversationnel et l'état des sessions.",
        "Orchestration backend : extraction de l'intention, sélection de l'outil, exécution, formatage de la réponse.",
      ],
      en: [
        "Modular NestJS architecture with extensible tool registry and automatic tool discovery.",
        "OpenAI API integration with tool definitions (function calling) for reading and creating Calendar events.",
        "WhatsApp Business webhook handling: reception, signature validation, dispatch.",
        "Prisma / PostgreSQL persistence for conversational context and session state.",
        "Backend orchestration: intent extraction, tool selection, execution, response formatting.",
      ],
    },
    technologies: ["NestJS", "TypeScript", "Prisma", "PostgreSQL", "OpenAI API", "WhatsApp Business API", "Google Calendar API", "Docker"],
    results: {
      fr: [
        "Registre d'outils extensible : ajouter un nouvel outil = déclarer une fonction et son schéma JSON.",
        "Délai moyen de réponse WhatsApp → action Calendar < 3 secondes en test local.",
      ],
      en: [
        "Extensible tool registry: adding a new tool = declare a function and its JSON schema.",
        "Average response time WhatsApp → Calendar action < 3 seconds in local testing.",
      ],
    },
  },

  {
    slug: "kamix",
    featured: false,
    categories: ["fintech"],
    imageKey: "kamix",
    title: {
      fr: "Kamix — Plateforme KPI & outils crypto",
      en: "Kamix — KPI Platform & crypto tools",
    },
    summary: {
      fr: "Conception et développement de la plateforme de suivi des KPI d'un service de transfert d'argent vers l'Afrique reposant sur les cryptomonnaies, plus une application de gestion des investisseurs.",
      en: "Design and development of the KPI monitoring platform for a cryptocurrency-based money transfer service to Africa, plus an investor management application.",
    },
    role: {
      fr: "Développeur Fullstack — conception et réalisation complète des applications.",
      en: "Full-Stack Developer — end-to-end design and development of the applications.",
    },
    context: {
      fr: "Kamix SAS propose des transferts d'argent vers l'Afrique utilisant les cryptomonnaies comme couche de règlement intermédiaire. L'équipe avait besoin d'outils internes pour suivre les indicateurs métier et gérer les investisseurs.",
      en: "Kamix SAS offers money transfers to Africa using cryptocurrencies as the intermediate settlement layer. The team needed internal tools to monitor business KPIs and manage investors.",
    },
    achievements: {
      fr: [
        "Conception et réalisation d'une plateforme de suivi des KPI : volumes de transactions, délais, marges, alertes.",
        "Développement d'une application de gestion des investisseurs (Node.js, React, MongoDB).",
        "Réalisation d'une application de comptabilité des cryptomonnaies pour les entreprises.",
        "Outil de collecte et de distribution des prix historiques des actifs numériques en haute disponibilité.",
      ],
      en: [
        "Designed and built a KPI monitoring platform: transaction volumes, delays, margins, alerts.",
        "Developed an investor management application (Node.js, React, MongoDB).",
        "Built a cryptocurrency accounting application for businesses.",
        "High-availability tool for collecting and distributing historical digital asset prices.",
      ],
    },
    technologies: ["Node.js", "React", "MongoDB", "TypeScript", "Docker", "GitHub Actions"],
  },

  {
    slug: "monix",
    featured: false,
    categories: ["fintech", "mobile"],
    imageKey: null,
    title: {
      fr: "Monix — Cartes virtuelles & paiements en ligne",
      en: "Monix — Virtual Cards & Online Payments",
    },
    summary: {
      fr: "Application mobile pour créer des cartes bancaires virtuelles alimentées via Mobile Money et les utiliser pour les paiements en ligne.",
      en: "Mobile app to create virtual bank cards funded via Mobile Money for online payments.",
    },
    context: {
      fr: "Monix (éditeur : Digitalix payments Ltd) permet aux utilisateurs de créer des cartes bancaires virtuelles, de les alimenter par Mobile Money et de les utiliser pour des paiements en ligne, avec support des cartes 3D Secure.",
      en: "Monix (publisher: Digitalix payments Ltd) enables users to create virtual bank cards, fund them via Mobile Money, and use them for online payments, including 3D Secure card support.",
    },
    achievements: {
      fr: [
        "Création de cartes bancaires virtuelles.",
        "Recharge et retrait via Mobile Money.",
        "Support des cartes 3D Secure.",
        "Système de parrainage.",
      ],
      en: [
        "Virtual bank card creation.",
        "Top-up and withdrawal via Mobile Money.",
        "3D Secure card support.",
        "Referral system.",
      ],
    },
    technologies: [],
    links: [
      {
        label: "Google Play",
        url: "https://play.google.com/store/apps/details?id=com.monix.monix.monix&hl=fr",
        kind: "playstore",
      },
      {
        label: "App Store",
        url: "https://apps.apple.com/cm/app/monix-cartes-bancaires/id6745223995",
        kind: "appstore",
      },
    ],
  },

  {
    slug: "lemlist",
    featured: false,
    categories: ["enterprise", "web"],
    imageKey: "lemlist",
    title: {
      fr: "Lemlist — Outils d'acquisition utilisateurs",
      en: "Lemlist — User acquisition tools",
    },
    summary: {
      fr: "Mission freelance : conception et déploiement d'outils d'acquisition utilisateurs pour la plateforme d'email automation Lemlist.",
      en: "Freelance assignment: design and deployment of user acquisition tools for the Lemlist email automation platform.",
    },
    role: {
      fr: "Développeur Fullstack freelance — développement complet, intégration et déploiement.",
      en: "Freelance Full-Stack Developer — end-to-end development, integration, and deployment.",
    },
    context: {
      fr: "Mission freelance à distance (France) d'août à octobre 2024. Lemlist est une plateforme d'automatisation des emails de prospection utilisée par des milliers d'entreprises.",
      en: "Remote freelance assignment (France), August to October 2024. Lemlist is an email automation platform used by thousands of businesses.",
    },
    achievements: {
      fr: [
        "Conception et mise en ligne d'un téléchargeur de vidéos LinkedIn.",
        "Développement d'un détecteur de spam pour qualifier les listes d'emails.",
        "Développement complet, intégration et déploiement des outils.",
      ],
      en: [
        "Designed and launched a LinkedIn video downloader.",
        "Developed a spam detector for qualifying email lists.",
        "End-to-end development, integration, and deployment of the tools.",
      ],
    },
    technologies: ["Node.js", "React", "TypeScript", "Docker"],
  },

  {
    slug: "constellio-nano-dev",
    featured: false,
    categories: ["enterprise"],
    imageKey: null,
    title: {
      fr: "Constellio — Mission via Nano Dev SARL",
      en: "Constellio — Assignment through Nano Dev SARL",
    },
    summary: {
      fr: "Développeur Fullstack Senior en mission pour Constellio (Canada), entreprise du groupe Harris Computer, via Nano Dev SARL.",
      en: "Senior Full-Stack Developer on assignment for Constellio (Canada), a company within the Harris Computer group, through Nano Dev SARL.",
    },
    role: {
      fr: "Développeur Fullstack Senior freelance via Nano Dev SARL — Constellio n'est pas un employeur direct.",
      en: "Senior Full-Stack Developer freelance through Nano Dev SARL — Constellio is not a direct employer.",
    },
    context: {
      fr: "Mission débutée en février 2025 pour Constellio, Canada. Constellio fait partie du groupe Harris Computer. La mission se déroule en télétravail via Nano Dev SARL.",
      en: "Assignment started February 2025 for Constellio, Canada. Constellio is part of the Harris Computer group. The assignment is remote, through Nano Dev SARL.",
    },
    achievements: {
      fr: [
        "Conception, développement et tests d'applications ; participation aux choix d'architecture et à la feuille de route.",
        "Contribution à l'optimisation des performances et à l'amélioration des pratiques de développement.",
        "Participation aux réunions de suivi et aux sessions de formation.",
      ],
      en: [
        "Designed, developed and tested applications; contributed to architectural decisions and the roadmap.",
        "Contributed to performance optimization and development practice improvements.",
        "Participated in project follow-up meetings and training sessions.",
      ],
    },
    technologies: ["TypeScript", "React", "Node.js", "PostgreSQL"],
  },

  {
    slug: "avomark",
    featured: false,
    categories: ["enterprise"],
    imageKey: "avomark",
    title: {
      fr: "Avomark — Plateforme de fidélisation client",
      en: "Avomark — Customer Loyalty Platform",
    },
    summary: {
      fr: "Évolution d'une plateforme SaaS française de fidélisation et de marketing omnicanal utilisée par plus de 4 000 points de vente, dans le cadre d'une mission chez Abyster Consulting.",
      en: "Evolution of a French omnichannel loyalty and marketing SaaS platform used by 4,000+ retail points, as part of an assignment at Abyster Consulting.",
    },
    role: {
      fr: "Développeur Fullstack chez Abyster Consulting — évolution de la plateforme, nouvelles fonctionnalités, intégrations.",
      en: "Full-Stack Developer at Abyster Consulting — platform evolution, new features, integrations.",
    },
    context: {
      fr: "Avomark est un SaaS bordelais fondé en 1989 qui équipe plus de 4 000 points de vente en France avec des outils de fidélisation, de CRM et de marketing multicanal (SMS, email, push). Mission réalisée en tant que développeur chez Abyster Consulting.",
      en: "Avomark is a Bordeaux-based SaaS founded in 1989, equipping 4,000+ retail locations in France with loyalty, CRM and multichannel marketing tools (SMS, email, push). Assignment carried out as a developer at Abyster Consulting.",
    },
    achievements: {
      fr: [
        "Évolution et maintenance de la plateforme .NET MVC : nouvelles fonctionnalités, refactoring, corrections.",
        "Développement de composants frontend Angular pour les interfaces de gestion des campagnes et des clients.",
        "Travail sur les connecteurs POS et les modules de fidélisation (cartes digitales, cagnottes, bons d'achat).",
        "Collaboration en équipe avec revue de code et intégration continue.",
      ],
      en: [
        "Platform evolution and maintenance on .NET MVC: new features, refactoring, bug fixes.",
        "Development of Angular frontend components for campaign and customer management interfaces.",
        "Work on POS connectors and loyalty modules (digital cards, wallets, vouchers).",
        "Team collaboration with code review and continuous integration.",
      ],
    },
    technologies: [".NET", "C#", "MVC", "Angular", "TypeScript", "SQL Server"],
    links: [{ label: "avomark.co", url: "https://avomark.co", kind: "web" }],
  },

  {
    slug: "erp-dgi-congo",
    featured: false,
    categories: ["enterprise"],
    imageKey: null,
    title: {
      fr: "ERP DGI Congo — Direction Générale des Impôts",
      en: "DGI Congo ERP — Tax Administration System",
    },
    summary: {
      fr: "Développement d'un ERP pour la Direction Générale des Impôts de la République du Congo, dans le cadre d'une mission chez Abyster Consulting.",
      en: "Development of an ERP system for the General Tax Directorate (DGI) of the Republic of Congo, as part of an assignment at Abyster Consulting.",
    },
    role: {
      fr: "Développeur Frontend chez Abyster Consulting — développement Angular de l'interface de gestion fiscale.",
      en: "Frontend Developer at Abyster Consulting — Angular development of the tax management interface.",
    },
    context: {
      fr: "La Direction Générale des Impôts de la République du Congo avait besoin d'une solution ERP pour moderniser la gestion de l'administration fiscale. Le backend était en Java. Mission réalisée chez Abyster Consulting.",
      en: "The General Tax Directorate of the Republic of Congo needed an ERP solution to modernize tax administration management. The backend was in Java. Assignment carried out at Abyster Consulting.",
    },
    achievements: {
      fr: [
        "Développement des interfaces Angular : gestion des rôles, permissions et flux de validation.",
        "Implémentation des modules métier frontend : contribuables, déclarations, paiements.",
        "Intégration avec l'API Java backend : contrats API, gestion des erreurs, mapping des données.",
        "Mise en place des tableaux de bord de reporting et de suivi des dossiers fiscaux.",
      ],
      en: [
        "Angular interface development: role management, permissions and validation workflows.",
        "Implementation of frontend business modules: taxpayers, declarations, payments.",
        "Java backend API integration: API contracts, error handling, data mapping.",
        "Implementation of reporting dashboards and tax file tracking interfaces.",
      ],
    },
    technologies: ["Angular", "TypeScript", "REST API"],
  },

  {
    slug: "bridge-africa",
    featured: false,
    categories: ["enterprise", "web"],
    imageKey: null,
    title: {
      fr: "Bridge Africa Ventures — Présence digitale",
      en: "Bridge Africa Ventures — Digital Presence",
    },
    summary: {
      fr: "Développement d'interfaces web et intégration d'API pour Bridge Africa Ventures, une plateforme camerounaise permettant aux PME africaines de créer leur présence digitale et d'accéder à l'e-commerce.",
      en: "Web interface development and API integration for Bridge Africa Ventures, a Cameroonian platform enabling African SMEs to build their digital presence and access e-commerce.",
    },
    role: {
      fr: "Développeur Frontend — conception d'interfaces et intégration des services API.",
      en: "Frontend Developer — interface design and API service integration.",
    },
    context: {
      fr: "Bridge Africa Ventures (Yaoundé) accompagne les PME africaines dans leur transformation digitale : création de sites web, marketplace en ligne, SMS/USSD pour les zones à faible connectivité, et formation des entrepreneurs. Mission de août 2021 à février 2022.",
      en: "Bridge Africa Ventures (Yaoundé) supports African SMEs in their digital transformation: website creation, online marketplace, SMS/USSD for low-connectivity zones, and entrepreneur training. Assignment from August 2021 to February 2022.",
    },
    achievements: {
      fr: [
        "Développement d'interfaces web pour la plateforme de mise en ligne des entreprises locales.",
        "Intégration des API de services externes et gestion des flux de données.",
        "Contribution au module marketplace : pages entreprises, annuaires, comparaison de prix.",
        "Travail sur la compatibilité multi-plateforme et l'accessibilité pour les zones à faible connectivité.",
      ],
      en: [
        "Web interface development for the local business listing platform.",
        "Integration of external service APIs and data flow management.",
        "Contribution to the marketplace module: business pages, directories, price comparison.",
        "Work on cross-platform compatibility and accessibility for low-connectivity zones.",
      ],
    },
    technologies: ["Vue.js", "JavaScript", "Node.js", "REST API"],
    links: [
      {
        label: "bridgeafricaventures.com",
        url: "https://www.bridgeafrica.bridgeafricaventures.com/",
        kind: "web",
      },
    ],
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((p) => p.featured);
}
