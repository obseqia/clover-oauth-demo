import Link from "next/link";
import { cloverFetch } from "@/lib/clover/client";
import { CloverOrdersResponseSchema, type CloverOrder } from "@/lib/clover/schemas";
import { getSession } from "@/lib/clover/session";
import { formatCurrency } from "@/lib/clover/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const revalidate = 0;

function OrderStateBadge({ order }: { order: CloverOrder }) {
  const label = order.paymentState ?? order.state ?? "open";
  const isPaid = label === "PAID";
  return (
    <Badge variant={isPaid ? "default" : "secondary"}>
      {label}
    </Badge>
  );
}

export default async function OrdersPage() {
  const session = await getSession();
  if (!session) return null;

  let orders: CloverOrder[] = [];
  let error: string | null = null;

  try {
    const data = await cloverFetch(
      `/v3/merchants/${session.merchantId}/orders?orderBy=createdTime+DESC&limit=50&expand=payments`,
      {},
      CloverOrdersResponseSchema
    );
    orders = data.elements;
  } catch (e) {
    error = e instanceof Error ? e.message : "Error al cargar órdenes";
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-[22px] font-semibold tracking-tight text-foreground"
            style={{ letterSpacing: "-0.015em" }}
          >
            Órdenes
          </h1>
          <p className="text-[13.5px] text-muted-foreground mt-1">
            Historial de órdenes del merchant
          </p>
        </div>
        <Button render={<Link href="/dashboard/orders/new" />} nativeButton={false}>
          Nueva Orden
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[13.5px] text-destructive">
          {error}
        </div>
      )}

      <div
        className="overflow-hidden rounded-xl border border-border bg-white"
        style={{ boxShadow: "var(--elev-1)" }}
      >
        {/* Header */}
        <div className="grid grid-cols-[1fr_130px_130px_140px] border-b border-border bg-[var(--background)]">
          <div className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono">
            ID
          </div>
          <div className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono text-right">
            Total
          </div>
          <div className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono text-center">
            Estado
          </div>
          <div className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono text-right">
            Creada
          </div>
        </div>

        {/* Rows */}
        {orders.length === 0 && !error ? (
          <div className="flex flex-col items-center gap-3 py-14">
            <span className="flex h-14 w-14 items-center justify-center rounded-[14px] bg-accent text-[var(--primary)]">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
              </svg>
            </span>
            <p className="text-[17px] font-semibold text-foreground">Sin órdenes</p>
            <p className="text-[13.5px] text-muted-foreground">Crea tu primera orden para empezar.</p>
          </div>
        ) : (
          orders.map((order) => (
            <Link
              key={order.id}
              href={`/dashboard/orders/${order.id}`}
              className="grid grid-cols-[1fr_130px_130px_140px] border-t border-border first:border-t-0 transition-colors hover:bg-[rgba(248,249,255,0.6)] cursor-pointer"
            >
              <div className="px-4 py-3.5 text-[13.5px] font-mono text-muted-foreground truncate">
                {order.id}
              </div>
              <div className="px-4 py-3.5 text-[13.5px] text-foreground text-right tabular-nums font-mono">
                {order.total != null ? formatCurrency(order.total) : "—"}
              </div>
              <div className="px-4 py-3.5 flex items-center justify-center">
                <OrderStateBadge order={order} />
              </div>
              <div className="px-4 py-3.5 text-[12.5px] text-muted-foreground text-right tabular-nums">
                {order.createdTime
                  ? new Date(order.createdTime).toLocaleDateString("es-MX", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "—"}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
