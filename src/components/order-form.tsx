"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/clover/format";
import type { CloverItem } from "@/lib/clover/schemas";
import { toast } from "sonner";

interface OrderItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
}

export function OrderForm({ items }: { items: CloverItem[] }) {
  const router = useRouter();
  const [selectedItems, setSelectedItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(false);

  function toggleItem(item: CloverItem) {
    setSelectedItems((prev) => {
      const exists = prev.find((i) => i.itemId === item.id);
      if (exists) {
        return prev.filter((i) => i.itemId !== item.id);
      }
      return [...prev, { itemId: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  }

  function updateQuantity(itemId: string, quantity: number) {
    setSelectedItems((prev) =>
      prev.map((i) => (i.itemId === itemId ? { ...i, quantity: Math.max(1, quantity) } : i))
    );
  }

  const total = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  async function handleSubmit() {
    if (selectedItems.length === 0) {
      toast.error("Selecciona al menos un producto");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/clover/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: selectedItems }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al crear orden");
      }

      const data = await res.json();
      toast.success("Orden creada exitosamente");
      router.push(`/dashboard/orders/${data.order.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-3">
        <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono px-1">
          Selecciona productos
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {items.map((item) => {
            const isSelected = selectedItems.some((i) => i.itemId === item.id);
            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 cursor-pointer transition-all ${
                  isSelected
                    ? "border-[var(--primary)] bg-accent"
                    : "border-border bg-white hover:border-muted-foreground/40"
                }`}
                style={{ boxShadow: isSelected ? "var(--elev-2)" : "var(--elev-1)" }}
                onClick={() => toggleItem(item)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[13.5px] font-semibold text-foreground">{item.name}</p>
                    <p className="text-[12.5px] text-muted-foreground tabular-nums font-mono mt-0.5">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                  {isSelected && <Badge variant="default">Seleccionado</Badge>}
                </div>
              </div>
            );
          })}
        </div>
        {items.length === 0 && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-white py-14">
            <span className="flex h-14 w-14 items-center justify-center rounded-[14px] bg-accent text-[var(--primary)]">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/></svg>
            </span>
            <p className="text-[17px] font-semibold text-foreground">No hay productos</p>
            <p className="text-[13.5px] text-muted-foreground max-w-[360px]">
              Agrega productos en tu dashboard de Clover.
            </p>
          </div>
        )}
      </div>

      {/* Order summary */}
      <div>
        <div className="sticky top-8 rounded-xl border border-border bg-white" style={{ boxShadow: "var(--elev-1)" }}>
          <div className="border-b border-border px-5 py-4">
            <div className="text-sm font-semibold text-foreground">Resumen de Orden</div>
          </div>
          <div className="p-5 space-y-4">
            {selectedItems.length === 0 ? (
              <p className="text-[13.5px] text-muted-foreground">
                Selecciona productos para agregar a la orden.
              </p>
            ) : (
              <>
                <div className="space-y-3">
                  {selectedItems.map((item) => (
                    <div key={item.itemId} className="flex items-center gap-2">
                      <span className="flex-1 text-[13.5px] truncate text-foreground">{item.name}</span>
                      <Input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(item.itemId, parseInt(e.target.value) || 1)
                        }
                        className="w-16 h-8 text-center"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <span className="text-[13.5px] w-20 text-right tabular-nums font-mono text-foreground">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border pt-3 flex justify-between font-semibold text-foreground">
                  <span>Total</span>
                  <span className="tabular-nums font-mono">{formatCurrency(total)}</span>
                </div>
              </>
            )}
            <Button
              className="w-full"
              disabled={selectedItems.length === 0 || loading}
              onClick={handleSubmit}
            >
              {loading ? "Creando..." : "Crear Orden"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
