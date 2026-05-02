"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItemProps {
  href: string;
  label: string;
  icon: React.ReactNode;
  exact?: boolean;
}

export function NavItem({ href, label, icon, exact = false }: NavItemProps) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <Link
      href={href}
      className="relative flex items-center gap-2.5 rounded-[7px] px-2.5 py-[7px] text-[13.5px] transition-colors"
      style={{
        fontWeight: active ? 600 : 500,
        color: active ? "var(--primary)" : "var(--fg-2)",
        background: active ? "var(--primary-soft)" : "transparent",
      }}
      onMouseEnter={(e) => {
        if (!active) (e.currentTarget as HTMLElement).style.background = "var(--bg-elevated)";
      }}
      onMouseLeave={(e) => {
        if (!active) (e.currentTarget as HTMLElement).style.background = "transparent";
      }}
    >
      {active && (
        <span
          className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-sm bg-[var(--primary)]"
          aria-hidden
        />
      )}
      <span className="flex-none opacity-70">{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
