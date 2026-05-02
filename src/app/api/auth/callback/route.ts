import { NextRequest, NextResponse } from "next/server";
import { CloverTokenSchema } from "@/lib/clover/schemas";
import { setSession } from "@/lib/clover/session";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const merchantId = searchParams.get("merchant_id");

  if (!code) {
    console.error("[OAuth Callback] No code parameter received");
    return NextResponse.redirect(
      new URL("/?error=missing_code", request.url)
    );
  }

  const tokenRes = await fetch(`${process.env.CLOVER_API_BASE}/oauth/v2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.CLOVER_APP_ID,
      client_secret: process.env.CLOVER_APP_SECRET,
      code,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    const text = await tokenRes.text();
    console.error("[OAuth Callback] Token exchange failed:", {
      status: tokenRes.status,
      body: text,
    });
    return NextResponse.redirect(
      new URL("/?error=token_exchange_failed", request.url)
    );
  }

  const rawToken = await tokenRes.json();

  try {
    const token = CloverTokenSchema.parse(rawToken);

    await setSession({
      accessToken: token.access_token,
      refreshToken: token.refresh_token,
      merchantId: token.merchant_id ?? merchantId ?? "",
    });

    return NextResponse.redirect(new URL("/dashboard", request.url));
  } catch (e) {
    console.error("[OAuth Callback] Zod parse or session error:", e);
    return NextResponse.redirect(
      new URL("/?error=token_exchange_failed", request.url)
    );
  }
}
