"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState, useTransition } from "react";

interface EventRow {
  id: string;
  mode: string;
  locale: string;
  input: Record<string, unknown>;
  resultSummary: Record<string, unknown>;
  userAgent: string | null;
  createdAt: string;
}

interface Props {
  events: EventRow[];
  total: number;
  page: number;
  perPage: number;
  quickCount: number;
  advancedCount: number;
  avgRoi: number | null;
  avgNpv: number | null;
  filters: {
    tool: string;
    mode?: string;
    locale?: string;
    from?: string;
    to?: string;
  };
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: "€", USD: "$", GBP: "£", CHF: "CHF", XAF: "FCFA",
  XOF: "FCFA", CAD: "CA$", NGN: "₦", ZAR: "R", MAD: "DH",
  GHS: "₵", KES: "Ksh",
};

function fmt(n: number | undefined | null, decimals = 0): string {
  if (n == null || !isFinite(n)) return "—";
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: decimals }).format(n);
}

function fmtCurrency(n: number | undefined | null, currency?: string): string {
  if (n == null || !isFinite(n)) return "—";
  const sym = currency ? (CURRENCY_SYMBOLS[currency] ?? currency) : "";
  return `${sym}${fmt(n)}`;
}

function parseUA(ua: string | null): string {
  if (!ua) return "—";
  if (/mobile/i.test(ua)) return "Mobile";
  if (/tablet/i.test(ua)) return "Tablette";
  return "Desktop";
}

export default function ToolAnalyticsDashboard({
  events, total, page, perPage,
  quickCount, advancedCount, avgRoi, avgNpv, filters,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const [expanded, setExpanded] = useState<string | null>(null);

  const totalAll = quickCount + advancedCount;
  const totalPages = Math.ceil(total / perPage);

  function navigate(params: Record<string, string | undefined>) {
    const sp = new URLSearchParams();
    const merged = { ...filters, ...params };
    Object.entries(merged).forEach(([k, v]) => { if (v) sp.set(k, v); });
    startTransition(() => router.push(`${pathname}?${sp.toString()}`));
  }

  function exportCsv() {
    const headers = [
      "id", "date", "mode", "locale", "device",
      "employees", "dailyHours", "hourlyCost", "workingDays",
      "automatable%", "adoption%", "supervision%", "deploymentMonth",
      "implementationCost", "monthlyRunCost", "currency", "horizon",
      "discountRate%", "realizationRate%",
      "roiFinancial%", "roiEconomic%", "npvFinancial", "irrAnnual%",
      "paybackMonths", "tco", "annualSaving", "fteEquivalent",
    ];

    const rows = events.map((e) => {
      const i = e.input as Record<string, unknown>;
      const r = e.resultSummary as Record<string, number | string | undefined>;
      return [
        e.id,
        new Date(e.createdAt).toISOString(),
        e.mode,
        e.locale,
        parseUA(e.userAgent),
        i.employeeCount, i.dailyProcessHours, i.loadedHourlyCost, i.workingDaysPerYear,
        i.automatablePercent, i.adoptionRate, i.supervisionRate, i.deploymentMonth,
        i.implementationCost, i.monthlyRunCost, i.currency, i.horizon,
        i.discountRate, i.financialRealizationRate,
        typeof r.roiFinancial === "number" ? r.roiFinancial.toFixed(1) : "",
        typeof r.roiEconomic === "number" ? r.roiEconomic.toFixed(1) : "",
        typeof r.npvFinancial === "number" ? r.npvFinancial.toFixed(0) : "",
        typeof r.irrAnnual === "number" ? r.irrAnnual.toFixed(1) : "",
        typeof r.paybackMonths === "number" ? r.paybackMonths.toFixed(0) : "",
        typeof r.tco === "number" ? r.tco.toFixed(0) : "",
        typeof r.annualSaving === "number" ? r.annualSaving.toFixed(0) : "",
        typeof r.fteEquivalent === "number" ? r.fteEquivalent.toFixed(2) : "",
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `roi-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Analytics — Outils</h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} simulations enregistrées</p>
        </div>
        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-2 bg-forest-dark text-ivory text-sm font-medium px-4 py-2 rounded-lg hover:bg-forest transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Exporter CSV ({total})
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total simulations", value: fmt(totalAll), sub: "tous outils" },
          { label: "Mode Rapide", value: fmt(quickCount), sub: `${totalAll ? Math.round((quickCount / totalAll) * 100) : 0}% des sessions` },
          { label: "Mode Avancé", value: fmt(advancedCount), sub: `${totalAll ? Math.round((advancedCount / totalAll) * 100) : 0}% des sessions` },
          { label: "ROI moyen (financier)", value: avgRoi != null ? `${fmt(avgRoi)}%` : "—", sub: avgNpv != null ? `NPV moy. ${fmt(avgNpv)} €` : "données insuffisantes" },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500 font-medium">{card.label}</p>
            <p className="font-heading text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-wrap gap-3">
          <select
            value={filters.mode ?? ""}
            onChange={(e) => navigate({ mode: e.target.value || undefined, page: "1" })}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white text-gray-700"
          >
            <option value="">Tous les modes</option>
            <option value="quick">Rapide</option>
            <option value="advanced">Avancé</option>
          </select>

          <select
            value={filters.locale ?? ""}
            onChange={(e) => navigate({ locale: e.target.value || undefined, page: "1" })}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white text-gray-700"
          >
            <option value="">Toutes langues</option>
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>

          <input
            type="date"
            value={filters.from ?? ""}
            onChange={(e) => navigate({ from: e.target.value || undefined, page: "1" })}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white text-gray-700"
            placeholder="Depuis"
          />
          <input
            type="date"
            value={filters.to ?? ""}
            onChange={(e) => navigate({ to: e.target.value || undefined, page: "1" })}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white text-gray-700"
            placeholder="Jusqu'au"
          />

          {(filters.mode || filters.locale || filters.from || filters.to) && (
            <button
              onClick={() => navigate({ mode: undefined, locale: undefined, from: undefined, to: undefined, page: "1" })}
              className="text-sm text-red-500 hover:text-red-700 px-2"
            >
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {["Date", "Mode", "Langue", "Devise", "Employés", "Coût/h", "Automatisable", "Impl.", "ROI fin.", "NPV", "Payback", "Device", ""].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-3 py-2.5 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {events.length === 0 && (
                <tr>
                  <td colSpan={13} className="px-4 py-10 text-center text-gray-400 text-sm">
                    Aucune simulation enregistrée
                  </td>
                </tr>
              )}
              {events.map((e) => {
                const i = e.input as Record<string, unknown>;
                const r = e.resultSummary as Record<string, unknown>;
                const isOpen = expanded === e.id;
                const currency = (i.currency as string | undefined) ?? (r.currency as string | undefined);

                return (
                  <>
                    <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-3 py-2 whitespace-nowrap text-gray-500">
                        {new Date(e.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td className="px-3 py-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${e.mode === "quick" ? "bg-blue-50 text-blue-700" : "bg-purple-50 text-purple-700"}`}>
                          {e.mode === "quick" ? "Rapide" : "Avancé"}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-gray-600 uppercase text-xs">{e.locale}</td>
                      <td className="px-3 py-2 text-gray-600">{currency ?? "—"}</td>
                      <td className="px-3 py-2 text-gray-700 font-medium">{fmt(i.employeeCount as number)}</td>
                      <td className="px-3 py-2 text-gray-600">{fmtCurrency(i.loadedHourlyCost as number, currency)}</td>
                      <td className="px-3 py-2 text-gray-600">{i.automatablePercent != null ? `${i.automatablePercent}%` : "—"}</td>
                      <td className="px-3 py-2 text-gray-600">{fmtCurrency(i.implementationCost as number, currency)}</td>
                      <td className="px-3 py-2 font-semibold">
                        {(() => {
                          const roi = typeof r.roiFinancial === "number" ? r.roiFinancial : null;
                          return (
                            <span className={roi != null && roi > 0 ? "text-green-600" : roi != null && roi < 0 ? "text-red-500" : "text-gray-500"}>
                              {roi != null && isFinite(roi) ? `${fmt(roi)}%` : "—"}
                            </span>
                          );
                        })()}
                      </td>
                      <td className="px-3 py-2 text-gray-600">{fmtCurrency(typeof r.npvFinancial === "number" ? r.npvFinancial : null, currency)}</td>
                      <td className="px-3 py-2 text-gray-600">
                        {typeof r.paybackMonths === "number" && isFinite(r.paybackMonths) ? `${fmt(r.paybackMonths)} mois` : "—"}
                      </td>
                      <td className="px-3 py-2 text-gray-400 text-xs">{parseUA(e.userAgent)}</td>
                      <td className="px-3 py-2">
                        <button
                          onClick={() => setExpanded(isOpen ? null : e.id)}
                          className="text-xs text-forest-dark/50 hover:text-forest transition-colors"
                        >
                          {isOpen ? "Masquer" : "Détail"}
                        </button>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr key={`${e.id}-detail`} className="bg-gray-50">
                        <td colSpan={13} className="px-4 py-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                            <div>
                              <p className="font-semibold text-gray-500 mb-1">Input process</p>
                              <div className="space-y-0.5 text-gray-700">
                                <p>Employés : {String(i.employeeCount ?? "—")}</p>
                                <p>Heures/j : {String(i.dailyProcessHours ?? "—")}</p>
                                <p>Jours travaillés : {String(i.workingDaysPerYear ?? "—")}</p>
                                <p>Coût chargé/h : {fmtCurrency(i.loadedHourlyCost as number, currency)}</p>
                              </div>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-500 mb-1">Hypothèses automation</p>
                              <div className="space-y-0.5 text-gray-700">
                                <p>Automatisable : {String(i.automatablePercent ?? "—")}%</p>
                                <p>Adoption : {String(i.adoptionRate ?? "—")}%</p>
                                <p>Supervision : {String(i.supervisionRate ?? "—")}%</p>
                                <p>Déploiement : M+{String(i.deploymentMonth ?? "—")}</p>
                              </div>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-500 mb-1">Investissement</p>
                              <div className="space-y-0.5 text-gray-700">
                                <p>Impl. : {fmtCurrency(i.implementationCost as number, currency)}</p>
                                <p>Run/mois : {fmtCurrency(i.monthlyRunCost as number, currency)}</p>
                                <p>Horizon : {String(i.horizon ?? "—")} mois</p>
                                <p>Actualisation : {String(i.discountRate ?? "—")}%</p>
                              </div>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-500 mb-1">Résultats</p>
                              <div className="space-y-0.5 text-gray-700">
                                <p>ROI éco : {typeof r.roiEconomic === "number" ? `${fmt(r.roiEconomic)}%` : "—"}</p>
                                <p>IRR : {typeof r.irrAnnual === "number" && isFinite(r.irrAnnual) ? `${fmt(r.irrAnnual, 1)}%` : "—"}</p>
                                <p>TCO : {fmtCurrency(typeof r.tco === "number" ? r.tco : null, currency)}</p>
                                <p>Économie annuelle : {fmtCurrency(typeof r.annualSaving === "number" ? r.annualSaving : null, currency)}</p>
                                <p>ETP récupéré : {typeof r.fteEquivalent === "number" ? fmt(r.fteEquivalent, 2) : "—"}</p>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-gray-50">
            <p className="text-xs text-gray-500">
              {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} sur {total}
            </p>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => navigate({ page: String(page - 1) })}
                className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-100 transition-colors"
              >
                ← Précédent
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => navigate({ page: String(page + 1) })}
                className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-100 transition-colors"
              >
                Suivant →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
