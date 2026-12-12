"use client";

import { useState } from "react";
import type { QuickModeInput } from "../../types";

interface Props {
  input: QuickModeInput;
  locale: "fr" | "en";
}

function encodeState(input: QuickModeInput): string {
  try {
    return btoa(JSON.stringify(input));
  } catch {
    return "";
  }
}

export default function ActionBar({ input, locale }: Props) {
  const isFr = locale === "fr";
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const encoded = encodeState(input);
    if (!encoded) return;
    const url = `${window.location.origin}${window.location.pathname}?s=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt(isFr ? "Copiez ce lien :" : "Copy this link:", url);
    }
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="flex items-center gap-2 justify-end flex-wrap">
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-dark/60 hover:text-forest border border-forest-dark/20 hover:border-forest rounded-lg px-3 py-1.5 transition-colors bg-white"
      >
        {copied ? (
          <>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {isFr ? "Lien copié !" : "Link copied!"}
          </>
        ) : (
          <>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            {isFr ? "Partager" : "Share"}
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handlePrint}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-dark/60 hover:text-forest border border-forest-dark/20 hover:border-forest rounded-lg px-3 py-1.5 transition-colors bg-white print:hidden"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 6 2 18 2 18 9" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="8" />
        </svg>
        {isFr ? "Export PDF" : "Export PDF"}
      </button>
    </div>
  );
}
