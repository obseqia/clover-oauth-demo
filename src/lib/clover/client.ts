import { z } from "zod";
import { getSession } from "./session";

export async function cloverFetch<T>(
  path: string,
  options: RequestInit = {},
  schema: z.ZodSchema<T>
): Promise<T> {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");

  const baseUrl = process.env.CLOVER_API_BASE;
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.accessToken}`,
      ...options.headers,
    },
    cache: "no-store",
  });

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
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");

  const baseUrl = process.env.CLOVER_CHECKOUT_BASE;
  const res = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.accessToken}`,
      "X-Clover-Merchant-Id": session.merchantId,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Clover Checkout API error ${res.status}: ${text}`);
  }

  const json = await res.json();
  return schema.parse(json);
}
