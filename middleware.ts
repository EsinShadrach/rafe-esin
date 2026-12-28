import { NextResponse, type NextRequest } from "next/server";

/**
 * Two resumes, one link. Visitors in Nigeria get the one with my Nigerian
 * number; everyone else, and anyone we can't place, gets the US one.
 *
 *   public/resume.pdf     US number
 *   public/resume-ng.pdf  Nigerian number
 *
 * Vercel adds the country header. It's missing in local development.
 */
export function middleware(request: NextRequest) {
  if (request.headers.get("x-vercel-ip-country") === "NG") {
    return NextResponse.rewrite(new URL("/resume-ng.pdf", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: "/resume.pdf" };
