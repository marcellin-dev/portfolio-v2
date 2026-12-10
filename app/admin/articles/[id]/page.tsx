import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { verifySession } from "@/lib/admin/auth";
import AdminShell from "@/components/admin/AdminShell";
import ArticleForm from "@/components/admin/articles/ArticleForm";
import { findArticleById } from "@/features/articles/repositories/article.repository";
import { updateArticleAction } from "@/features/articles/actions";

export const metadata = { robots: "noindex, nofollow" };

export default async function EditArticlePage({ params }: { params: { id: string } }) {
  const token = cookies().get("admin_session")?.value;
  if (!verifySession(token)) redirect("/admin");

  const article = await findArticleById(params.id);
  if (!article) notFound();

  const boundAction = updateArticleAction.bind(null, article.id);

  return (
    <AdminShell>
      <div className="mb-8">
        <Link href="/admin/articles" className="text-sm text-forest-dark/50 hover:text-forest">
          ← Articles
        </Link>
        <h1 className="font-heading font-black text-2xl text-forest-dark mt-2">Modifier l'article</h1>
        <p className="text-sm text-forest-dark/40 font-mono mt-1">{article.slug}</p>
      </div>
      <div className="bg-white rounded-xl border border-forest-dark/10 p-6">
        <ArticleForm
          initialData={{
            id: article.id,
            title: article.title,
            slug: article.slug,
            description: article.description,
            content: article.content,
            category: article.category,
            draft: article.draft,
            readingTime: article.readingTime,
          }}
          action={boundAction}
        />
      </div>
    </AdminShell>
  );
}
