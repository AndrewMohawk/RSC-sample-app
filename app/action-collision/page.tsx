import CollisionClient from "./CollisionClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function ActionCollisionPage({
  searchParams,
}: {
  searchParams?: {
    k1?: string;
    k2?: string;
    k3?: string;
    keylist?: string;
    permalink?: string;
    guarded?: string;
    get?: (key: string) => string | null;
  };
}) {
  const params = await Promise.resolve(searchParams);
  const getParam = (key: string) => {
    if (params && typeof params.get === "function") {
      return params.get(key);
    }
    if (params && typeof params.toString === "function") {
      const raw = params.toString();
      const parsed = new URLSearchParams(raw);
      const value = parsed.get(key);
      if (value !== null) {
        return value;
      }
    }
    return (params as any)?.[key] ?? null;
  };
  const k1 = getParam("k1") || undefined;
  const k2 = getParam("k2") || undefined;
  const k3 = getParam("k3") || undefined;
  const keylist = getParam("keylist") || undefined;
  const permalink = getParam("permalink") || undefined;
  const multi = getParam("multi") === "1";
  const guarded = getParam("guarded") === "1";
  const keys = keylist
    ? keylist.split(",").map((key: string) => key.trim()).filter(Boolean)
    : undefined;
  console.log("action-collision keys", keylist, keys?.length, "multi", multi);
  return (
    <div data-debug-k1={k1} data-debug-keylist={keylist} data-debug-raw={params?.toString?.()}>
      <CollisionClient
        k1={k1}
        k2={k2}
        k3={k3}
        keys={keys}
        permalink={permalink}
        multi={multi}
        guarded={guarded}
      />
    </div>
  );
}
