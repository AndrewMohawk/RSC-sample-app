import { cookies, draftMode, headers } from "next/headers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const draft = await draftMode();
  const previewCookie = cookieStore.get("__prerender_bypass")?.value || "";
  const url = new URL(request.url);

  return Response.json({
    carrier: url.searchParams.get("carrier") || "direct",
    enabled: draft.isEnabled,
    previewCookiePresent: previewCookie.length > 0,
    previewCookieLength: previewCookie.length,
    xMiddlewareSetCookieSeen: headerStore.get("x-middleware-set-cookie"),
    xMiddlewareRewriteSeen: headerStore.get("x-middleware-rewrite"),
    cookieHeaderSeen: headerStore.get("cookie"),
    secret: draft.isEnabled ? "DRAFT-SECRET-OK" : "PUBLIC-ONLY",
  });
}
