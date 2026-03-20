import type { ReactNode } from "react";
import Link from "next/link";

import { BarChart3, FileText, LayoutDashboard, ShieldAlert } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";

const navItems = [
  { href: "/dashboard", label: "Обзор", icon: LayoutDashboard },
  { href: "/dashboard/debts", label: "Каталог долгов", icon: FileText },
  { href: "/dashboard/proposals", label: "Предложения", icon: BarChart3 },
  { href: "/dashboard/admin", label: "Модерация", icon: ShieldAlert },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen py-6">
      <div className="page-shell">
        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="glass-panel rounded-3xl border border-white/40 p-5">
            <BrandMark />
            <nav className="mt-8 space-y-2">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/70 hover:text-foreground"
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              ))}
            </nav>
          </aside>

          <div className="space-y-6">
            <header className="glass-panel flex items-center justify-between rounded-3xl border border-white/40 px-5 py-4">
              <div>
                <p className="text-sm font-medium text-primary">Робочий простір угод</p>
                <h1 className="text-2xl font-semibold tracking-tight">
                  Центр керування маркетплейсом боргів
                </h1>
              </div>
              <Link className="text-sm font-medium text-muted-foreground" href="/">
                Маркетинговая страница
              </Link>
            </header>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
