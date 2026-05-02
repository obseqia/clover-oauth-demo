import { NextResponse } from "next/server";

export async function GET() {
  const params = new URLSearchParams({
    client_id: process.env.CLOVER_APP_ID!,
    response_type: "code",
    redirect_uri: `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/callback`,
  });

  const url = `${process.env.CLOVER_OAUTH_BASE}/oauth/v2/authorize?${params}`;
  return NextResponse.redirect(url);
}
