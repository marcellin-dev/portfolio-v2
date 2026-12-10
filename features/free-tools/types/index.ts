import type { ComponentType } from "react";

export type ToolCategory =
  | "calculator"
  | "assessment"
  | "generator"
  | "simulator"
  | "audit"
  | "developer"
  | "ai-demo";

export interface ToolFeatures {
  exportPdf?: boolean;
  share?: boolean;
  saveLocally?: boolean;
}

export interface ToolTranslations {
  name: string;
  description: string;
  longDescription?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface ToolDefinition {
  id: string;
  slug: string;
  category: ToolCategory;
  icon: string;
  tags: string[];
  features: ToolFeatures;
  version: string;
  /** Use full page width — no sidebar, no extra white-box wrapper */
  fullWidth?: boolean;
  translations: {
    fr: ToolTranslations;
    en: ToolTranslations;
  };
  /** The interactive component rendered on the tool page */
  component: ComponentType<ToolComponentProps>;
}

export interface ToolComponentProps {
  locale: "fr" | "en";
}

export interface ToolWithSettings extends ToolDefinition {
  enabled: boolean;
  featured: boolean;
  displayOrder: number;
}
