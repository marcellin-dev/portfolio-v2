import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/admin/auth";
import AdminShell from "@/components/admin/AdminShell";
import "@/features/free-tools/registry";
import { getAllTools } from "@/features/free-tools/registry/registry";

async function getToolSettings() {
  try {
    const { prisma } = await import("@/infrastructure/database/prisma");
    return prisma.toolSetting.findMany();
  } catch {
    return [];
  }
}

export default async function AdminToolsPage() {
  const token = cookies().get("admin_session")?.value;
  if (!verifySession(token)) redirect("/admin");

  const tools = getAllTools();
  const settings = await getToolSettings();
  const settingsMap = new Map(settings.map((s) => [s.toolId, s]));

  return (
    <AdminShell>
      <h1 className="text-xl font-heading font-bold text-forest-dark mb-6">Outils</h1>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Outil</th>
              <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Catégorie</th>
              <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Version</th>
              <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Statut DB</th>
              <th className="text-left px-4 py-3 font-medium text-forest-dark/70">Lien</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tools.map((tool) => {
              const setting = settingsMap.get(tool.id);
              return (
                <tr key={tool.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span>{tool.icon}</span>
                      <div>
                        <p className="font-medium text-forest-dark">{tool.translations.fr.name}</p>
                        <p className="text-xs text-forest-dark/40">{tool.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-forest-dark/60">{tool.category}</td>
                  <td className="px-4 py-3 text-forest-dark/60">{tool.version}</td>
                  <td className="px-4 py-3">
                    {setting ? (
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${setting.enabled ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {setting.enabled ? "Activé" : "Désactivé"}
                      </span>
                    ) : (
                      <span className="text-xs text-orange-600">Non configuré</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={`/fr/tools/${tool.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-forest hover:underline"
                    >
                      Voir →
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
