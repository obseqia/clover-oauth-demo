import Link from "next/link";
import { getSession } from "@/lib/clover/session";
import { Button } from "@/components/ui/button";
import { NavItem } from "@/components/nav-item";

const navGroups: { title: string; items: { href: string; label: string; icon: () => React.ReactElement; exact?: boolean }[] }[] = [
  {
    title: "General",
    items: [
      { href: "/dashboard", label: "Overview", icon: IconDashboard, exact: true },
    ],
  },
  {
    title: "Clover",
    items: [
      { href: "/dashboard/items",      label: "Inventario",   icon: IconPackage },
      { href: "/dashboard/orders",     label: "Órdenes",      icon: IconCart },
      { href: "/dashboard/orders/new", label: "Nueva Orden",  icon: IconPlus },
    ],
  },
];

function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" width={size} height={size} style={{ flex: "none" }}>
      <circle cx="32" cy="32" r="22" stroke="#37618E" strokeWidth="8" strokeLinecap="round" />
      <path d="M50 22 C 46 14, 38 10, 32 10" stroke="#37618E" strokeWidth="8" strokeLinecap="round" />
      <path d="M44 44 L 54 54" stroke="#F58F1E" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  const merchantId = session?.merchantId || "";
  const initials = merchantId.slice(0, 2).toUpperCase() || "MX";

  return (
    <div className="flex min-h-full">
      {/* Sidebar */}
      <aside
        className="w-[248px] shrink-0 flex flex-col bg-white border-r border-[var(--border-soft)]"
        style={{ boxShadow: "var(--elev-1)" }}
      >
        {/* Logo lockup */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 px-4 py-4 no-underline"
          style={{ textDecoration: "none" }}
        >
          <LogoMark size={24} />
          <span
            className="text-[15px] font-bold tracking-tight"
            style={{ color: "var(--fg-1)", letterSpacing: "-0.01em" }}
          >
            Clover <span style={{ color: "var(--brand-orange)" }}>Demo</span>
          </span>
        </Link>

        {/* Workspace badge */}
        <div
          className="mx-2.5 mb-2 flex items-center gap-2 rounded-lg px-2.5 py-2 border"
          style={{ background: "linear-gradient(180deg,#FAFBFD 0%,#F2F3FA 100%)", borderColor: "var(--border-soft)" }}
        >
          <span
            className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-md text-[11px] font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #37618E, #2D5278)", boxShadow: "inset 0 -1px 0 rgba(0,0,0,.08)" }}
          >
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[12.5px] font-semibold leading-tight" style={{ color: "var(--fg-1)" }}>
              Merchant
            </div>
            <div
              className="truncate text-[10px] font-mono uppercase tracking-wider leading-tight mt-0.5"
              style={{ color: "var(--fg-muted)" }}
            >
              {merchantId || "—"}
            </div>
          </div>
        </div>

        {/* Navigation groups */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-2">
          {navGroups.map((group) => (
            <div key={group.title} className="mb-2">
              <div
                className="px-2.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.06em] font-mono"
                style={{ color: "var(--fg-muted)" }}
              >
                {group.title}
              </div>
              {group.items.map((item) => (
                <NavItem
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  exact={item.exact}
                  icon={<item.icon />}
                />
              ))}
            </div>
          ))}
        </nav>

        {/* Bottom: logout */}
        <div className="border-t p-3" style={{ borderColor: "var(--border-soft)" }}>
          <form action="/api/auth/logout" method="POST">
            <Button variant="outline" size="sm" className="w-full" type="submit">
              Desconectar
            </Button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-full bg-[var(--bg-canvas)]">
        <main className="flex-1 p-7">{children}</main>
      </div>
    </div>
  );
}

function IconDashboard() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/>
      <rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>
    </svg>
  );
}

function IconPackage() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16.5 9.4 7.55 4.24"/>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
      <polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/>
    </svg>
  );
}

function IconCart() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
    </svg>
  );
}

function IconPlus() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
    </svg>
  );
}
