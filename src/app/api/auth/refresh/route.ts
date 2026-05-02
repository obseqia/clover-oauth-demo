import { NextResponse } from "next/server";
import { getSession, refreshTokens } from "@/lib/clover/session";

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

  try {
    await refreshTokens();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Refresh failed" },
      { status: 500 }
    );
  }
}
