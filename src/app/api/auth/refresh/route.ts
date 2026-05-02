import { NextResponse } from "next/server";
import { getSession, setSession } from "@/lib/clover/session";

export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No session" }, { status: 401 });
  }
  if (!session.refreshToken) {
    return NextResponse.json(
      { error: "No refresh token available. Re-authorize the app from Clover." },
      { status: 400 }
    );
  }

  const refreshUrl = `${process.env.CLOVER_API_BASE}/oauth/v2/refresh`;
  const res = await fetch(refreshUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.CLOVER_APP_ID,
      refresh_token: session.refreshToken,
    }),
  });

  const text = await res.text();
  if (!res.ok) {
    return NextResponse.json(
      { error: `Token refresh failed (${res.status}): ${text}` },
      { status: res.status }
    );
  }

  const data = JSON.parse(text);
  await setSession({
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? session.refreshToken,
    merchantId: session.merchantId,
  });

  return NextResponse.json({ ok: true });
}
