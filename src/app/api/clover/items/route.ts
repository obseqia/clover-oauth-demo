import { NextResponse } from "next/server";
import { cloverFetch } from "@/lib/clover/client";
import { CloverItemsResponseSchema } from "@/lib/clover/schemas";
import { getSession } from "@/lib/clover/session";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await cloverFetch(
      `/v3/merchants/${session.merchantId}/items`,
      {},
      CloverItemsResponseSchema
    );
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
