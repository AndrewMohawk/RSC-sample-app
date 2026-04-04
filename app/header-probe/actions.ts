"use server";

import fs from "node:fs";
import path from "node:path";
import { cookies, headers } from "next/headers";

function getLogPath() {
  return (
    process.env.HEADER_PROBE_LOG_PATH ||
    path.join(process.cwd(), "forwarded-header-probe.log")
  );
}

export async function recordForwardedHeaders(formData: FormData): Promise<void> {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const payload = String(formData.get("payload") || "");
  const record = {
    payload,
    xActionForwarded: headerStore.get("x-action-forwarded"),
    xAuth: headerStore.get("x-auth"),
    xMatchedPath: headerStore.get("x-matched-path"),
    xNowRouteMatches: headerStore.get("x-now-route-matches"),
    xMiddlewareRewrite: headerStore.get("x-middleware-rewrite"),
    xMiddlewareSetCookie: headerStore.get("x-middleware-set-cookie"),
    authCookie: cookieStore.get("auth")?.value || "",
    previewCookie: cookieStore.get("__prerender_bypass")?.value || "",
    cookieHeader: headerStore.get("cookie") || "",
  };

  fs.appendFileSync(getLogPath(), `${JSON.stringify(record)}\n`);
}
