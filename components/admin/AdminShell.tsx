"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/admin/actions";

const NAV_ITEMS = [
  { href: "/admin", label: "Tableau de bord", exact: true },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/resources", label: "Ressources" },
  { href: "/admin/share-links", label: "Liens de partage" },
  { href: "/admin/tools", label: "Outils" },
];

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  function isActive(href: string, exact: boolean = false) {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <header className="bg-forest-dark text-ivory px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-heading font-bold text-sm">
            marcellin<span className="text-terracotta">.</span>admin
          </span>
          <nav className="flex gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs font-medium px-3 py-1.5 rounded transition-colors ${
                  isActive(item.href, item.exact)
                    ? "bg-ivory/15 text-ivory"
                    : "text-ivory/60 hover:text-ivory hover:bg-ivory/10"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="text-xs text-ivory/60 hover:text-ivory transition-colors"
          >
            Déconnexion
          </button>
        </form>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
