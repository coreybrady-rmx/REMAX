import { NextResponse, type NextRequest } from "next/server";
import { BASE_PATH } from "@/lib/base-path";
import { nextHeadlineIndex } from "@/lib/headline-store";
import { HEADLINE_COOKIE, parseHeadlineCookie } from "@/lib/headlines";

export async function middleware(request: NextRequest) {
  if (parseHeadlineCookie(request.cookies.get(HEADLINE_COOKIE)?.value) !== null) {
    return NextResponse.next();
  }

  // QR readers may discard cookies. Render this visit without a redirect, then
  // remember the same headline for browsers that accept cookies.
  const index = await nextHeadlineIndex().catch(() => 0);
  request.cookies.set(HEADLINE_COOKIE, String(index));
  const response = NextResponse.next({ request: { headers: request.headers } });
  response.cookies.set(HEADLINE_COOKIE, String(index), {
    httpOnly: true,
    sameSite: "lax",
    path: BASE_PATH,
    maxAge: 60 * 60 * 24 * 400,
    secure: request.nextUrl.protocol === "https:",
  });
  return response;
}

export const config = {
  matcher: ["/"],
  runtime: "nodejs",
};
