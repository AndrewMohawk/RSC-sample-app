import { cookies, draftMode, headers } from "next/headers";

export const dynamic = "force-dynamic";

export default async function DraftPage({
  searchParams,
}: {
  searchParams?: Promise<{ carrier?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const cookieStore = await cookies();
  const headerStore = await headers();
  const draft = await draftMode();
  const previewCookie = cookieStore.get("__prerender_bypass")?.value || "";
  const state = {
    carrier: resolvedSearchParams?.carrier || "direct",
    enabled: draft.isEnabled,
    previewCookiePresent: previewCookie.length > 0,
    previewCookieLength: previewCookie.length,
    xMiddlewareSetCookieSeen: headerStore.get("x-middleware-set-cookie"),
    xMiddlewareRewriteSeen: headerStore.get("x-middleware-rewrite"),
    cookieHeaderSeen: headerStore.get("cookie"),
    secret: draft.isEnabled ? "DRAFT-SECRET-OK" : "PUBLIC-ONLY",
  };

  return <pre id="probe">{JSON.stringify(state)}</pre>;
}
