import { cookies } from "next/headers";
import { SessionSchema, type Session } from "./schemas";

const COOKIE_NAME = "clover_session";

export async function refreshTokens(): Promise<Session> {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");
  if (!session.refreshToken) throw new Error("No refresh token");

  const res = await fetch(`${process.env.CLOVER_API_BASE}/oauth/v2/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.CLOVER_APP_ID,
      refresh_token: session.refreshToken,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Token refresh failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  const newSession: Session = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? session.refreshToken,
    merchantId: session.merchantId,
  };
  await setSession(newSession);
  return newSession;
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) return null;

  try {
    const decoded = JSON.parse(Buffer.from(raw, "base64").toString("utf-8"));
    return SessionSchema.parse(decoded);
  } catch {
    return null;
  }
}

export async function setSession(data: Session): Promise<void> {
  const cookieStore = await cookies();
  const encoded = Buffer.from(JSON.stringify(data)).toString("base64");

  cookieStore.set(COOKIE_NAME, encoded, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, // 24 hours
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
