import { cookies } from "next/headers";
import { SessionSchema, type Session } from "./schemas";

const COOKIE_NAME = "clover_session";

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
