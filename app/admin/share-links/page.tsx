import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/admin/auth";
import AdminShell from "@/components/admin/AdminShell";
import ShareLinksManager from "@/components/admin/share-links/ShareLinksManager";

async function getShareLinks() {
  try {
    const { findShareLinks } = await import(
      "@/features/sharing/repositories/share-link.repository"
    );
    return findShareLinks({ pageSize: 50 });
  } catch {
    return { items: [], total: 0 };
  }
}

async function getResources() {
  try {
    const { findResources } = await import(
      "@/features/resources/repositories/resource.repository"
    );
    const { items } = await findResources({ pageSize: 100 });
    return items;
  } catch {
    return [];
  }
}

export default async function AdminShareLinksPage() {
  const token = cookies().get("admin_session")?.value;
  if (!verifySession(token)) redirect("/admin");

  const [{ items: links }, resources] = await Promise.all([
    getShareLinks(),
    getResources(),
  ]);

  return (
    <AdminShell>
      <ShareLinksManager links={links} resources={resources} />
    </AdminShell>
  );
}
