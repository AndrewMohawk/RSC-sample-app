import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  if (request.cookies.get("auth")?.value !== "1") {
    return new NextResponse("middleware blocked", {
      status: 401,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/middleware-secret"],
};
