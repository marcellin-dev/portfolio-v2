"use client";

import { useState } from "react";
import { SIMULATOR_TEMPLATES, applyTemplate } from "../../constants/templates";
import type { QuickModeInput } from "../../types";

interface Props {
  onApply: (input: QuickModeInput) => void;
  locale: "fr" | "en";
}

export default function TemplatesPanel({ onApply, locale }: Props) {
  const [open, setOpen] = useState(false);
  const [applied, setApplied] = useState<string | null>(null);
  const isFr = locale === "fr";

  function apply(id: string) {
    const tpl = SIMULATOR_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    onApply(applyTemplate(tpl));
    setApplied(id);
    setTimeout(() => setApplied(null), 2000);
  }

  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 text-xs font-semibold text-forest-dark/60 hover:text-forest transition-colors"
      >
        <span className="text-base">🗂️</span>
        {isFr ? "Modèles métiers" : "Industry templates"}
        <span className="ml-auto text-forest-dark/30">{open ? "▾" : "▸"}</span>
      </button>

      {open && (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {SIMULATOR_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => apply(tpl.id)}
              className={[
                "text-left rounded-xl border-2 px-3 py-2.5 transition-all",
                applied === tpl.id
                  ? "border-forest bg-forest/5"
                  : "border-forest-dark/15 bg-white hover:border-forest-dark/30 hover:shadow-sm",
              ].join(" ")}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{tpl.icon}</span>
                <span className="font-heading font-bold text-sm text-forest-dark">
                  {tpl.label[locale]}
                </span>
                {applied === tpl.id && (
                  <span className="ml-auto text-forest text-xs font-bold">✓</span>
                )}
              </div>
              <p className="text-xs text-forest-dark/50 leading-snug">
                {tpl.description[locale]}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
