import { NextResponse } from "next/server";
import { clearSession } from "@/lib/clover/session";

export async function POST(request: Request) {
  await clearSession();
  return NextResponse.redirect(new URL("/", request.url));
}
