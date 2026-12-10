import type { ToolDefinition } from "@/features/free-tools/types";

// Registry is the source of truth for tools implemented in code.
// Dynamic settings (enabled, order, featured) live in the DB (tool_settings table).
const registry = new Map<string, ToolDefinition>();

export function registerTool(tool: ToolDefinition): void {
  if (registry.has(tool.id)) {
    throw new Error(`Tool "${tool.id}" is already registered`);
  }
  registry.set(tool.id, tool);
}

export function getToolById(id: string): ToolDefinition | undefined {
  return registry.get(id);
}

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  for (const tool of Array.from(registry.values())) {
    if (tool.slug === slug) return tool;
  }
  return undefined;
}

export function getAllTools(): ToolDefinition[] {
  return Array.from(registry.values());
}

export function getToolIds(): string[] {
  return Array.from(registry.keys());
}
