import { NextRequest, NextResponse } from "next/server";
import { cloverFetch } from "@/lib/clover/client";
import {
  CloverOrderSchema,
  CloverLineItemSchema,
  CreateOrderBodySchema,
} from "@/lib/clover/schemas";
import { getSession } from "@/lib/clover/session";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = CreateOrderBodySchema.parse(await request.json());

    // Create empty order
    const order = await cloverFetch(
      `/v3/merchants/${session.merchantId}/orders`,
      { method: "POST", body: JSON.stringify({}) },
      CloverOrderSchema
    );

    // Add line items sequentially
    const lineItems = [];
    for (const item of body.items) {
      for (let i = 0; i < item.quantity; i++) {
        const lineItem = await cloverFetch(
          `/v3/merchants/${session.merchantId}/orders/${order.id}/line_items`,
          {
            method: "POST",
            body: JSON.stringify({
              item: { id: item.itemId },
              name: item.name,
              price: item.price,
            }),
          },
          CloverLineItemSchema
        );
        lineItems.push(lineItem);
      }
    }

    return NextResponse.json({ order, lineItems });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
