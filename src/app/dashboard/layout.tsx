import Link from "next/link";
import { getSession } from "@/lib/clover/session";
import { Button } from "@/components/ui/button";

const navGroups = [
  {
    title: "General",
    items: [
      { href: "/dashboard", label: "Overview", icon: "layout-dashboard" },
    ],
  },
  {
    title: "Clover",
    items: [
      { href: "/dashboard/items", label: "Inventario", icon: "package" },
      { href: "/dashboard/orders", label: "Órdenes", icon: "shopping-cart" },
      { href: "/dashboard/orders/new", label: "Nueva Orden", icon: "plus-circle" },
    ],
  },
];

function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" width={size} height={size}>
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

  return (
    <div className="flex min-h-full">
      {/* Sidebar */}
      <aside className="w-[260px] border-r border-border bg-[#F2F3FA] flex flex-col" style={{ boxShadow: "var(--elev-1)" }}>
        {/* Logo area */}
        <div className="flex items-center gap-2.5 px-5 py-4">
          <LogoMark />
          <span className="text-[15px] font-bold tracking-tight text-foreground">
            Clover <span style={{ color: "var(--brand-orange)" }}>Demo</span>
          </span>
        </div>

        {/* Workspace badge */}
        <div className="mx-3 mb-2 flex items-center gap-2 rounded-lg bg-secondary px-3 py-2">
          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-md text-[11px] font-semibold text-white" style={{ background: "linear-gradient(135deg, #37618E, #2D5278)" }}>
            {session?.merchantId?.slice(0, 2).toUpperCase() || "MX"}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[12.5px] font-semibold text-foreground leading-tight">
              Merchant
            </div>
            <div className="truncate text-[10px] font-mono uppercase tracking-wider text-muted-foreground leading-tight mt-0.5">
              {session?.merchantId || "—"}
            </div>
          </div>
        </div>

        {/* Navigation groups */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-2">
          {navGroups.map((group) => (
            <div key={group.title} className="mb-2">
              <div className="px-2.5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono">
                {group.title}
              </div>
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group relative flex items-center gap-2.5 rounded-[7px] px-2.5 py-[7px] text-[13.5px] font-medium text-[var(--fg-2,#43474E)] transition-colors hover:bg-muted"
                >
                  <NavIcon name={item.icon} />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>

        {/* Disconnect */}
        <div className="border-t border-border p-3">
          <form action="/api/auth/logout" method="POST">
            <Button variant="outline" size="sm" className="w-full" type="submit">
              Desconectar
            </Button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-full">
        <main className="flex-1 p-7">{children}</main>
      </div>
    </div>
  );
}

function NavIcon({ name }: { name: string }) {
  const icons: Record<string, React.ReactNode> = {
    "layout-dashboard": (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
    ),
    "package": (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/></svg>
    ),
    "shopping-cart": (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
    ),
    "plus-circle": (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>
    ),
  };
  return <span className="flex-none text-current opacity-70">{icons[name] || null}</span>;
}
