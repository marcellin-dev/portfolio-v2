import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/admin/auth";
import AdminShell from "@/components/admin/AdminShell";
import Link from "next/link";
import {
  publishResourceAction,
  unpublishResourceAction,
  archiveResourceAction,
  deleteResourceAction,
} from "@/features/resources/actions";

async function getResources() {
  try {
    const { findResources } = await import(
      "@/features/resources/repositories/resource.repository"
    );
    return findResources({ pageSize: 50 });
  } catch {
    return { items: [], total: 0 };
  }
}

const STATUS_BADGES: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-600",
  PUBLISHED: "bg-green-100 text-green-700",
  ARCHIVED: "bg-orange-100 text-orange-700",
};

const VISIBILITY_BADGES: Record<string, string> = {
  PUBLIC: "bg-blue-100 text-blue-700",
  UNLISTED: "bg-yellow-100 text-yellow-700",
  PRIVATE: "bg-gray-100 text-gray-500",
};

export default async function AdminResourcesPage() {
  const token = cookies().get("admin_session")?.value;
  if (!verifySession(token)) redirect("/admin");

  const { items: resources, total } = await getResources();

  return (
    <AdminShell>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-heading font-bold text-forest-dark">Ressources</h1>
          <p className="text-sm text-forest-dark/60">{total} ressource(s) au total</p>
        </div>
        <Link
          href="/admin/resources/new"
          className="bg-forest text-ivory text-sm font-medium px-4 py-2 rounded hover:bg-forest-light transition-colors"
        >
          + Nouvelle ressource
        </Link>
      </div>

      {resources.length === 0 ? (
        <div className="text-center py-16 text-forest-dark/40 text-sm">
          Aucune ressource. Créez-en une.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Titre</th>
                <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Type</th>
                <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Statut</th>
                <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Visibilité</th>
                <th className="text-right px-4 py-3 font-medium text-forest-dark/70">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {resources.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-forest-dark">{r.title}</p>
                      <p className="text-xs text-forest-dark/40">{r.slug}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-forest-dark/60">
                    {r.type.replace("_", " ")}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_BADGES[r.status]}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${VISIBILITY_BADGES[r.visibility]}`}>
                      {r.visibility}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 justify-end">
                      <Link
                        href={`/admin/resources/${r.id}`}
                        className="text-xs text-forest hover:underline"
                      >
                        Modifier
                      </Link>
                      {r.status !== "PUBLISHED" && (
                        <form action={publishResourceAction.bind(null, r.id)}>
                          <button className="text-xs text-green-700 hover:underline" type="submit">
                            Publier
                          </button>
                        </form>
                      )}
                      {r.status === "PUBLISHED" && (
                        <form action={unpublishResourceAction.bind(null, r.id)}>
                          <button className="text-xs text-orange-600 hover:underline" type="submit">
                            Dépublier
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
