import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { verifySession } from "@/lib/admin/auth";
import AdminShell from "@/components/admin/AdminShell";
import ArticleForm from "@/components/admin/articles/ArticleForm";
import { createArticleAction } from "@/features/articles/actions";

export const metadata = { robots: "noindex, nofollow" };

export default function NewArticlePage() {
  const token = cookies().get("admin_session")?.value;
  if (!verifySession(token)) redirect("/admin");

  return (
    <AdminShell>
      <div className="mb-8">
        <Link href="/admin/articles" className="text-sm text-forest-dark/50 hover:text-forest">
          ← Articles
        </Link>
        <h1 className="font-heading font-black text-2xl text-forest-dark mt-2">Nouvel article</h1>
      </div>
      <div className="bg-white rounded-xl border border-forest-dark/10 p-6">
        <ArticleForm action={createArticleAction} />
      </div>
    </AdminShell>
  );
}
