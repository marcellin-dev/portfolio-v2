"use client";

import { useState } from "react";
import type { ShareLinkWithResource } from "@/features/sharing/types";
import { createShareLinkAction, revokeShareLinkAction } from "@/features/sharing/actions";
import type { ResourceListItem } from "@/features/resources/types";

interface Props {
  links: ShareLinkWithResource[];
  resources: ResourceListItem[];
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        });
      }}
      className="text-xs text-forest hover:underline"
    >
      {copied ? "✓ Copié" : "Copier"}
    </button>
  );
}

export default function ShareLinksManager({ links: initialLinks, resources }: Props) {
  const [links, setLinks] = useState(initialLinks);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newLinkUrl, setNewLinkUrl] = useState<string | null>(null);

  async function handleCreate(formData: FormData) {
    setCreating(true);
    const result = await createShareLinkAction(formData);
    setCreating(false);
    if (result.success) {
      setNewLinkUrl(result.url);
      setShowForm(false);
    }
  }

  async function handleRevoke(id: string) {
    if (!confirm("Révoquer ce lien ?")) return;
    await revokeShareLinkAction(id);
    setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, active: false } : l)));
  }

  const baseUrl = typeof window !== "undefined"
    ? window.location.origin
    : "";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-heading font-bold text-forest-dark">Liens de partage</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-forest text-ivory text-sm font-medium px-4 py-2 rounded hover:bg-forest-light transition-colors"
        >
          + Nouveau lien
        </button>
      </div>

      {newLinkUrl && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-green-800">Lien créé avec succès</p>
            <p className="text-xs text-green-700 font-mono mt-0.5">{newLinkUrl}</p>
          </div>
          <CopyButton value={newLinkUrl} />
        </div>
      )}

      {showForm && (
        <form action={handleCreate} className="mb-6 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="font-medium text-forest-dark text-sm">Nouveau lien</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-forest-dark/70 block mb-1">Nom interne *</label>
              <input name="name" required className="w-full border border-gray-200 rounded px-3 py-2 text-sm" placeholder="LinkedIn ROI Calculator" />
            </div>
            <div>
              <label className="text-xs font-medium text-forest-dark/70 block mb-1">Type *</label>
              <select name="target" required className="w-full border border-gray-200 rounded px-3 py-2 text-sm">
                <option value="TOOL">Outil</option>
                <option value="RESOURCE">Ressource</option>
                <option value="PROJECT">Projet</option>
                <option value="PAGE">Page</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-forest-dark/70 block mb-1">Slug outil</label>
              <input name="toolSlug" className="w-full border border-gray-200 rounded px-3 py-2 text-sm" placeholder="automation-roi" />
            </div>
            <div>
              <label className="text-xs font-medium text-forest-dark/70 block mb-1">Campagne UTM</label>
              <input name="utmCampaign" className="w-full border border-gray-200 rounded px-3 py-2 text-sm" placeholder="linkedin-roi-jan25" />
            </div>
            <div>
              <label className="text-xs font-medium text-forest-dark/70 block mb-1">Source UTM</label>
              <input name="utmSource" className="w-full border border-gray-200 rounded px-3 py-2 text-sm" placeholder="linkedin" />
            </div>
            <div>
              <label className="text-xs font-medium text-forest-dark/70 block mb-1">Medium UTM</label>
              <input name="utmMedium" className="w-full border border-gray-200 rounded px-3 py-2 text-sm" placeholder="social" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={creating} className="bg-forest text-ivory text-sm font-medium px-4 py-2 rounded hover:bg-forest-light transition-colors disabled:opacity-60">
              {creating ? "Création..." : "Créer"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="text-sm text-forest-dark/50 hover:text-forest-dark">
              Annuler
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {links.length === 0 ? (
          <p className="text-center py-10 text-sm text-forest-dark/40">Aucun lien créé.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Nom</th>
                <th className="text-left px-4 py-3 font-medium text-forest-dark/70">URL courte</th>
                <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Cible</th>
                <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Statut</th>
                <th className="text-right px-4 py-3 font-medium text-forest-dark/70">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {links.map((link) => {
                const url = `${baseUrl}/s/${link.code}`;
                return (
                  <tr key={link.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-forest-dark">{link.name}</p>
                      {link.utmCampaign && (
                        <p className="text-xs text-forest-dark/40">{link.utmCampaign}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-forest-dark/60">/s/{link.code}</span>
                        <CopyButton value={url} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-forest-dark/60">
                      {link.target}{link.toolSlug ? ` / ${link.toolSlug}` : ""}
                      {link.resource ? ` / ${link.resource.slug}` : ""}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${link.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {link.active ? "Actif" : "Révoqué"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {link.active && (
                        <button
                          onClick={() => handleRevoke(link.id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Révoquer
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
