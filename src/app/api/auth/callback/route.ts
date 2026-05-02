import { NextRequest, NextResponse } from "next/server";
import { CloverTokenSchema } from "@/lib/clover/schemas";
import { setSession } from "@/lib/clover/session";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const merchantId = searchParams.get("merchant_id");
  const clientId = searchParams.get("client_id");
  const employeeId = searchParams.get("employee_id");

  console.log("[OAuth Callback] Received params:", {
    code: code ? `${code.slice(0, 8)}...` : null,
    merchant_id: merchantId,
    client_id: clientId,
    employee_id: employeeId,
  });

  if (!code) {
    console.error("[OAuth Callback] No code parameter received");
    return NextResponse.redirect(
      new URL("/?error=missing_code", request.url)
    );
  }

  // Clover sandbox uses the v1 token endpoint (GET with query params on the
  // OAuth base domain), NOT the v2 endpoint (POST with JSON on the API domain).
  // v1: GET https://sandbox.dev.clover.com/oauth/token?client_id=...&client_secret=...&code=...
  const v1Params = new URLSearchParams({
    client_id: process.env.CLOVER_APP_ID!,
    client_secret: process.env.CLOVER_APP_SECRET!,
    code,
  });
  const v1Url = `${process.env.CLOVER_OAUTH_BASE}/oauth/token?${v1Params}`;

  console.log("[OAuth Callback] Trying v1 token endpoint (GET):", {
    url: `${process.env.CLOVER_OAUTH_BASE}/oauth/token`,
    client_id: process.env.CLOVER_APP_ID,
    code: `${code.slice(0, 8)}...`,
  });

  let tokenRes = await fetch(v1Url, { method: "GET" });

  console.log("[OAuth Callback] v1 response:", {
    status: tokenRes.status,
    statusText: tokenRes.statusText,
  });

  // If v1 fails, try v2 endpoint (POST with JSON)
  if (!tokenRes.ok) {
    const v1Body = await tokenRes.text();
    console.warn("[OAuth Callback] v1 failed, trying v2 endpoint:", {
      status: tokenRes.status,
      body: v1Body,
    });

    const v2Url = `${process.env.CLOVER_API_BASE}/oauth/v2/token`;
    tokenRes = await fetch(v2Url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.CLOVER_APP_ID,
        client_secret: process.env.CLOVER_APP_SECRET,
        code,
        grant_type: "authorization_code",
      }),
    });

    console.log("[OAuth Callback] v2 response:", {
      status: tokenRes.status,
      statusText: tokenRes.statusText,
    });
  }

  if (!tokenRes.ok) {
    const text = await tokenRes.text();
    console.error("[OAuth Callback] Token exchange FAILED (both v1 and v2):", {
      status: tokenRes.status,
      body: text,
    });
    return NextResponse.redirect(
      new URL("/?error=token_exchange_failed", request.url)
    );
  }

  const rawToken = await tokenRes.json();
  console.log("[OAuth Callback] Token response body:", {
    ...rawToken,
    access_token: rawToken.access_token ? `${String(rawToken.access_token).slice(0, 8)}...` : null,
  });

  try {
    const token = CloverTokenSchema.parse(rawToken);

    await setSession({
      accessToken: token.access_token,
      refreshToken: token.refresh_token,
      merchantId: token.merchant_id ?? merchantId ?? "",
    });

    console.log("[OAuth Callback] Session set successfully, redirecting to /dashboard");
    return NextResponse.redirect(new URL("/dashboard", request.url));
  } catch (e) {
    console.error("[OAuth Callback] Zod parse or session error:", e);
    return NextResponse.redirect(
      new URL("/?error=token_exchange_failed", request.url)
    );
  }
}
