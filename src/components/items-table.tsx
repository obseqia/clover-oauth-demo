"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/clover/format";
import type { CloverItem } from "@/lib/clover/schemas";

export function ItemsTable({ items }: { items: CloverItem[] }) {
  const [search, setSearch] = useState("");

  const filtered = items.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Input
          placeholder="Buscar productos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <span className="text-[11px] font-semibold font-mono uppercase tracking-[0.04em] text-muted-foreground">
          {filtered.length} items
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-white" style={{ boxShadow: "var(--elev-1)" }}>
        {/* Header */}
        <div className="grid grid-cols-[1fr_120px_120px] border-b border-border bg-[var(--background)]">
          <div className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono">
            Producto
          </div>
          <div className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono text-right">
            Precio
          </div>
          <div className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono text-center">
            Estado
          </div>
        </div>

        {/* Rows */}
        {filtered.length === 0 ? (
          <div className="px-4 py-7 text-center text-[13.5px] text-muted-foreground">
            No se encontraron productos.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[1fr_120px_120px] border-t border-border first:border-t-0 transition-colors hover:bg-[rgba(248,249,255,0.6)] cursor-pointer"
            >
              <div className="px-4 py-3.5 text-[13.5px] font-medium text-foreground">
                {item.name}
              </div>
              <div className="px-4 py-3.5 text-[13.5px] text-foreground text-right tabular-nums font-mono">
                {formatCurrency(item.price)}
              </div>
              <div className="px-4 py-3.5 flex items-center justify-center">
                {item.hidden ? (
                  <Badge variant="secondary">Oculto</Badge>
                ) : (
                  <Badge variant="default">Disponible</Badge>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
