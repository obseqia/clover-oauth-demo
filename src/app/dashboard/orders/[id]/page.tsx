import { Badge } from "@/components/ui/badge";
import { cloverFetch } from "@/lib/clover/client";
import { CloverOrderSchema, CloverLineItemSchema } from "@/lib/clover/schemas";
import { getSession } from "@/lib/clover/session";
import { formatCurrency } from "@/lib/clover/format";
import { CheckoutButton } from "@/components/checkout-button";
import { z } from "zod";

export const revalidate = 0;

const LineItemsResponseSchema = z.object({
  elements: z.array(CloverLineItemSchema),
});

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return null;

  let order;
  let lineItems: z.infer<typeof CloverLineItemSchema>[] = [];

  try {
    order = await cloverFetch(
      `/v3/merchants/${session.merchantId}/orders/${id}?expand=payments`,
      {},
      CloverOrderSchema
    );
    const lineItemsData = await cloverFetch(
      `/v3/merchants/${session.merchantId}/orders/${id}/line_items`,
      {},
      LineItemsResponseSchema
    );
    lineItems = lineItemsData.elements;
  } catch {
    order = null;
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-white py-14">
        <span className="flex h-14 w-14 items-center justify-center rounded-[14px] bg-accent text-[var(--primary)]">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
        </span>
        <p className="text-[17px] font-semibold text-foreground">Orden no encontrada</p>
        <p className="text-[13.5px] text-muted-foreground">
          No se pudo cargar la orden con ID: <span className="font-mono">{id}</span>
        </p>
      </div>
    );
  }

  const checkoutLineItems = lineItems.map((li) => ({
    name: li.name ?? "Item",
    price: li.price,
    unitQty: 1,
  }));

  const total = lineItems.reduce((sum, li) => sum + li.price, 0);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-foreground" style={{ letterSpacing: "-0.015em" }}>
            Orden
          </h1>
          <p className="text-muted-foreground font-mono text-[12px] mt-0.5">{order.id}</p>
        </div>
        <Badge variant="secondary">{order.paymentState ?? order.state ?? "open"}</Badge>
      </div>

      {/* Order detail card */}
      <div className="rounded-xl border border-border bg-white overflow-hidden" style={{ boxShadow: "var(--elev-1)" }}>
        <div className="border-b border-border px-5 py-4 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-foreground">Detalle de la Orden</div>
            <div className="text-[12px] text-muted-foreground mt-0.5">
              Creada:{" "}
              {order.createdTime
                ? new Date(order.createdTime).toLocaleString()
                : "N/A"}
            </div>
          </div>
        </div>
        <div className="p-5 space-y-4">
          {lineItems.length > 0 ? (
            <>
              <div className="space-y-2">
                {lineItems.map((li) => (
                  <div key={li.id} className="flex justify-between text-[13.5px]">
                    <span className="text-foreground">{li.name ?? "Item"}</span>
                    <span className="tabular-nums font-mono text-foreground">{formatCurrency(li.price)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border pt-3 flex justify-between font-semibold text-foreground">
                <span>Total</span>
                <span className="tabular-nums font-mono">{formatCurrency(total)}</span>
              </div>
            </>
          ) : (
            <p className="text-muted-foreground text-[13.5px]">
              No se encontraron items en esta orden.
            </p>
          )}
        </div>
      </div>

      {/* Checkout section */}
      {lineItems.length > 0 && (
        <div className="rounded-xl border border-border bg-white" style={{ boxShadow: "var(--elev-1)" }}>
          <div className="border-b border-border px-5 py-4">
            <div className="text-sm font-semibold text-foreground">Generar Pago</div>
            <div className="text-[12.5px] text-muted-foreground mt-0.5">
              Genera un link de Clover Hosted Checkout para que tu cliente pague esta orden.
            </div>
          </div>
          <div className="p-5">
            <CheckoutButton lineItems={checkoutLineItems} />
          </div>
        </div>
      )}
    </div>
  );
}
