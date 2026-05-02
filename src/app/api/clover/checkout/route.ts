import { NextRequest, NextResponse } from "next/server";
import { CheckoutRequestSchema } from "@/lib/clover/schemas";
import { getSession } from "@/lib/clover/session";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rawBody = await request.json();
    const body = CheckoutRequestSchema.parse(rawBody);

    // Clover requires a customer object — use provided or a demo default
    const checkoutBody = {
      ...body,
      customer: body.customer ?? {
        email: "demo@example.com",
        firstName: "Demo",
        lastName: "Customer",
      },
    };

    const checkoutUrl = `${process.env.CLOVER_API_BASE}/invoicingcheckoutservice/v1/checkouts`;
    console.log("[Checkout] Calling:", checkoutUrl, JSON.stringify(checkoutBody, null, 2));

    const res = await fetch(checkoutUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
        "X-Clover-Merchant-Id": session.merchantId,
      },
      body: JSON.stringify(checkoutBody),
      cache: "no-store",
    });

    const responseText = await res.text();
    console.log("[Checkout] Response:", { status: res.status, body: responseText.slice(0, 500) });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Clover Checkout error ${res.status}: ${responseText}` },
        { status: res.status }
      );
    }

    const data = JSON.parse(responseText);
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Checkout] Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
