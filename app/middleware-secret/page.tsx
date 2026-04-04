import { cookies, headers } from "next/headers";

export const dynamic = "force-dynamic";

export default async function MiddlewareSecretPage() {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const state = {
    authCookie: cookieStore.get("auth")?.value || "",
    revalidateHeader: headerStore.get("x-prerender-revalidate"),
    secret: "MIDDLEWARE-SECRET-OK",
  };

  return <pre id="probe">{JSON.stringify(state)}</pre>;
}
