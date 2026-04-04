import { unstable_cache } from "next/cache";
import { cookies, draftMode, headers } from "next/headers";

const getCachedProbe = unstable_cache(
  async () => ({
    stamp: `${Date.now()}-${Math.random().toString(16).slice(2, 10)}`,
  }),
  ["revalidate-header-leak-target"],
  { tags: ["header-leak-tag"] },
);

export const dynamic = "force-dynamic";

export default async function RevalidateHeaderLeakTargetPage({
  searchParams,
}: {
  searchParams?: Promise<{ carrier?: string; mode?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const headerStore = await headers();
  const cookieStore = await cookies();
  const draft = await draftMode();
  const cachedProbe = await getCachedProbe();
  const state = {
    carrier: resolvedSearchParams?.carrier || "direct",
    mode: resolvedSearchParams?.mode || "direct",
    cachedStamp: cachedProbe.stamp,
    revalidatedTagsHeader: headerStore.get("x-next-revalidated-tags"),
    revalidateTagToken: headerStore.get("x-next-revalidate-tag-token"),
    bypassCookie: cookieStore.get("__prerender_bypass")?.value || "",
    draftEnabled: draft.isEnabled,
    secret: draft.isEnabled ? "DRAFT-SECRET-OK" : "PUBLIC-ONLY",
  };

  return <pre id="probe">{JSON.stringify(state)}</pre>;
}
