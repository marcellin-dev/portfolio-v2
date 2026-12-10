# Free Tools

## Overview

The Free Tools system is a feature-based framework allowing new interactive tools to be added without touching existing ones.

**Public URLs:**
- `/[locale]/tools` — catalogue of all tools
- `/[locale]/tools/[slug]` — individual tool page

---

## Architecture

```
features/free-tools/
  types/           — ToolDefinition, ToolComponentProps interfaces
  registry/        — Tool registry singleton (source of truth)
  core/            — Shared layout (ToolPageLayout)
  tools/
    automation-roi/
      definition.ts        — registers the tool
      schemas/             — Zod input/output schemas
      domain/              — Pure calculation functions
      components/          — React UI components
    ai-readiness/
      definition.ts
      domain/
      components/
```

---

## Add a new tool (checklist)

1. **Create the tool directory:**
   ```
   features/free-tools/tools/my-tool/
   ```

2. **Define the schema** in `schemas/index.ts`

3. **Implement domain logic** in `domain/calculator.ts` (pure functions, no side effects)

4. **Write tests** in `domain/calculator.test.ts`

5. **Build UI components** in `components/`

6. **Create `definition.ts`** — calls `registerTool(...)` with the ToolDefinition

7. **Create `index.ts`** — `import "./definition";`

8. **Register** by adding one import to `features/free-tools/registry/index.ts`:
   ```ts
   import "@/features/free-tools/tools/my-tool";
   ```

No other changes required. The tool will appear in the catalogue automatically.

---

## Tool Registry

The registry is the source of truth for tools **implemented in code**. Dynamic settings (enabled, featured, display order) live in the `tool_settings` DB table.

```ts
// Read the registry
import { getAllTools, getToolBySlug } from "@/features/free-tools/registry/registry";

const tools = getAllTools();
const tool = getToolBySlug("automation-roi");
```

---

## Existing tools

### Automation ROI Calculator (`automation-roi`)

**Purpose:** Calculate the economic value of automating repetitive processes.

**Inputs:** employees, work days, daily hours, hourly cost, automatable %, implementation cost, monthly run cost, currency.

**Outputs:** annual repetitive cost, recoverable hours, gross time value, net gain, ROI %, payback period, 12/24/36-month projections, 3 scenarios.

**Tests:** `features/free-tools/tools/automation-roi/domain/calculator.test.ts`

### AI Readiness Assessment (`ai-readiness`)

**Purpose:** Assess a company's AI maturity with a weighted questionnaire.

**17 questions across 9 dimensions:** digitalization, data, processes, automation, infrastructure, skills, security, governance, strategy.

**Outputs:** global score (0–100), maturity level, dimension scores, strengths, weaknesses, priority actions, 30/60/90-day roadmap.

**Tests:** `features/free-tools/tools/ai-readiness/domain/scoring.test.ts`

---

## ToolDefinition interface

```ts
interface ToolDefinition {
  id: string;             // unique identifier (matches tool_settings.tool_id)
  slug: string;           // URL slug
  category: ToolCategory;
  icon: string;           // emoji or image URL
  tags: string[];
  features: {
    exportPdf?: boolean;
    share?: boolean;
    saveLocally?: boolean;
  };
  version: string;
  translations: {
    fr: { name, description, longDescription?, seoTitle?, seoDescription? };
    en: { name, description, longDescription?, seoTitle?, seoDescription? };
  };
  component: ComponentType<{ locale: "fr" | "en" }>;
}
```

---

## Run tests

```bash
npm test
```
