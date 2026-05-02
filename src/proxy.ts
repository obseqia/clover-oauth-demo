import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Clover marketplace installs redirect to "/" with code + merchant_id.
  // Forward to the callback handler to complete the OAuth exchange.
  if (pathname === "/" && searchParams.has("code")) {
    const callbackUrl = new URL("/api/auth/callback", request.url);
    callbackUrl.search = request.nextUrl.search;
    return NextResponse.redirect(callbackUrl);
  }

  if (pathname.startsWith("/dashboard")) {
    const session = request.cookies.get("clover_session");
    if (!session?.value) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*"],
};
