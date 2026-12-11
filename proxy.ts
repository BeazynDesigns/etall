import { NextResponse, type NextRequest } from "next/server";

/**
 * Basic auth for internal routes (/styleguide). Brief §4: "behind auth".
 * - STYLEGUIDE_PASSWORD set → require it (user defaults to "beazyn").
 * - Not set → open in development, 404 in production.
 */
export function proxy(request: NextRequest) {
  const password = process.env.STYLEGUIDE_PASSWORD;
  const user = process.env.STYLEGUIDE_USER ?? "beazyn";

  if (!password) {
    return process.env.NODE_ENV === "production"
      ? new NextResponse(null, { status: 404 })
      : NextResponse.next();
  }

  const header = request.headers.get("authorization") ?? "";
  const [scheme, encoded] = header.split(" ");
  if (scheme === "Basic" && encoded) {
    const [u, ...rest] = atob(encoded).split(":");
    if (u === user && rest.join(":") === password) return NextResponse.next();
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Beazyn internal", charset="UTF-8"' },
  });
}

export const config = {
  matcher: ["/styleguide/:path*"],
};
