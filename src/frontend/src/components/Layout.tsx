import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import {
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import type { ReactNode } from "react";
import type { Page } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const NAV_ITEMS: { id: Page; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "inventory", label: "Inventory", icon: Package },
  { id: "sales", label: "Sales", icon: ShoppingCart },
  { id: "payments", label: "Payments", icon: CreditCard },
];

const PAGE_TITLES: Record<Page, string> = {
  dashboard: "Dashboard",
  inventory: "Inventory Management",
  sales: "Sales",
  payments: "Payments",
};

interface LayoutProps {
  children: ReactNode;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  userName: string;
  isAdmin: boolean;
}

export default function Layout({
  children,
  currentPage,
  onNavigate,
  userName,
  isAdmin,
}: LayoutProps) {
  const { clear } = useInternetIdentity();
  const qc = useQueryClient();

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  const initials = userName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside
        className="w-60 flex-shrink-0 flex flex-col border-r border-sidebar-border"
        style={{ background: "oklch(var(--sidebar))" }}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-sidebar-border">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "oklch(var(--primary) / 0.12)" }}
          >
            <ShoppingBag
              className="w-5 h-5"
              style={{ color: "oklch(var(--primary))" }}
            />
          </div>
          <div>
            <p className="font-bold text-sm text-foreground leading-tight">
              Jena Verity
            </p>
            <p className="text-xs text-muted-foreground">Store</p>
          </div>
        </div>

        {/* User block */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-sidebar-border">
          <Avatar className="w-9 h-9">
            <AvatarFallback
              className="text-xs font-semibold"
              style={{
                background: "oklch(var(--primary) / 0.12)",
                color: "oklch(var(--primary))",
              }}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground truncate">
              {userName}
            </p>
            <p className="text-xs text-muted-foreground">
              {isAdmin ? "Admin" : "Staff"}
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 space-y-1" data-ocid="nav.panel">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = currentPage === id;
            return (
              <button
                type="button"
                key={id}
                data-ocid={`nav.${id}.link`}
                onClick={() => onNavigate(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="px-3 pb-4">
          <button
            type="button"
            data-ocid="nav.logout.button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 border-b border-border bg-card flex items-center justify-between px-6 flex-shrink-0">
          <div>
            <h1 className="text-base font-semibold text-foreground">
              {PAGE_TITLES[currentPage]}
            </h1>
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
              <span>Home</span>
              <ChevronRight className="w-3 h-3" />
              <span style={{ color: "oklch(var(--primary))" }}>
                {PAGE_TITLES[currentPage]}
              </span>
            </div>
          </div>
          <Avatar className="w-8 h-8 cursor-pointer">
            <AvatarFallback
              className="text-xs font-semibold"
              style={{
                background: "oklch(var(--primary) / 0.12)",
                color: "oklch(var(--primary))",
              }}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>

        {/* Footer */}
        <footer className="border-t border-border bg-card px-6 py-3 flex items-center justify-between flex-shrink-0">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Jena Verity Store. All rights reserved.
          </p>
          <div className="flex gap-4">
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Built with ❤️ using caffeine.ai
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
