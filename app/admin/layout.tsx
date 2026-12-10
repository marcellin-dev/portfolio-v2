import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { verifySession } from "@/lib/admin/auth";
import AdminShell from "@/components/admin/AdminShell";

export const metadata = { robots: "noindex, nofollow" };

export default function AdminLayout({ children }: { children: ReactNode }) {
  const token = cookies().get("admin_session")?.value;

  // Unauthenticated: render children as-is (login form at /admin)
  if (!verifySession(token)) {
    return <>{children}</>;
  }

  return <AdminShell>{children}</AdminShell>;
}
