import { z } from "zod";
import { getSession, refreshTokens } from "./session";

export async function cloverFetch<T>(
  path: string,
  options: RequestInit = {},
  schema: z.ZodSchema<T>
): Promise<T> {
  let session = await getSession();
  if (!session) throw new Error("Not authenticated");

  const doFetch = (token: string) =>
    fetch(`${process.env.CLOVER_API_BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
      cache: "no-store",
    });

  let res = await doFetch(session.accessToken);

  if (res.status === 401 && session.refreshToken) {
    try {
      session = await refreshTokens();
      res = await doFetch(session.accessToken);
    } catch {
      // refresh failed — fall through to error below
    }
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Clover API error ${res.status}: ${text}`);
  }

  const json = await res.json();
  return schema.parse(json);
}

export async function cloverCheckoutFetch<T>(
  path: string,
  body: unknown,
  schema: z.ZodSchema<T>
): Promise<T> {
  let session = await getSession();
  if (!session) throw new Error("Not authenticated");

  const doFetch = (token: string, merchantId: string) =>
    fetch(`${process.env.CLOVER_CHECKOUT_BASE}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "X-Clover-Merchant-Id": merchantId,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

  let res = await doFetch(session.accessToken, session.merchantId);

  if (res.status === 401 && session.refreshToken) {
    try {
      session = await refreshTokens();
      res = await doFetch(session.accessToken, session.merchantId);
    } catch {
      // refresh failed — fall through to error below
    }
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Clover Checkout API error ${res.status}: ${text}`);
  }

  const json = await res.json();
  return schema.parse(json);
}
