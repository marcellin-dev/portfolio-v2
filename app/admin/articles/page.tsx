import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { verifySession } from "@/lib/admin/auth";
import AdminShell from "@/components/admin/AdminShell";
import { findAllArticles } from "@/features/articles/repositories/article.repository";
import { toggleArticleDraftAction, deleteArticleAction } from "@/features/articles/actions";

export const metadata = { robots: "noindex, nofollow" };

function formatDate(date: Date) {
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

export default async function AdminArticlesPage() {
  const token = cookies().get("admin_session")?.value;
  if (!verifySession(token)) redirect("/admin");

  const articles = await findAllArticles();

  return (
    <AdminShell>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading font-black text-2xl text-forest-dark">Articles</h1>
          <p className="text-sm text-forest-dark/50 mt-1">{articles.length} article(s)</p>
        </div>
        <Link
          href="/admin/articles/new"
          className="bg-forest text-ivory text-sm font-semibold px-4 py-2 rounded-lg hover:bg-forest-light transition-colors"
        >
          + Nouvel article
        </Link>
      </div>

      {articles.length === 0 ? (
        <div className="text-center py-16 text-forest-dark/40">
          Aucun article. <Link href="/admin/articles/new" className="text-forest underline">Créer le premier</Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-forest-dark/10 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-forest-dark/10">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-forest-dark/50 uppercase tracking-wide">Titre</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-forest-dark/50 uppercase tracking-wide">Catégorie</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-forest-dark/50 uppercase tracking-wide">Statut</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-forest-dark/50 uppercase tracking-wide">Date</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-dark/5">
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {articles.map((article: any) => (
                <tr key={article.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-forest-dark line-clamp-1">{article.title}</div>
                    <div className="text-xs text-forest-dark/40 font-mono">{article.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-forest-dark/60">{article.category}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      article.draft
                        ? "bg-amber-50 text-amber-700"
                        : "bg-green-50 text-green-700"
                    }`}>
                      {article.draft ? "Brouillon" : "Publié"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-forest-dark/50">
                    {formatDate(article.publishedAt ?? article.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <Link
                        href={`/admin/articles/${article.id}`}
                        className="text-xs text-forest hover:underline"
                      >
                        Modifier
                      </Link>
                      <form
                        action={toggleArticleDraftAction.bind(null, article.id, !article.draft)}
                      >
                        <button type="submit" className="text-xs text-forest-dark/50 hover:text-forest-dark">
                          {article.draft ? "Publier" : "Dépublier"}
                        </button>
                      </form>
                      <form action={deleteArticleAction.bind(null, article.id)}>
                        <button
                          type="submit"
                          className="text-xs text-red-400 hover:text-red-600"
                          onClick={(e) => {
                            if (!confirm("Supprimer cet article ?")) e.preventDefault();
                          }}
                        >
                          Supprimer
                        </button>
                      </form>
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
