import { cookies } from "next/headers";

import { routeOnlyAdminAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ForeignSecretPage() {
  const cookieStore = await cookies();
  const role = cookieStore.get("role")?.value || "";

  if (role !== "admin") {
    return <p>admin only</p>;
  }

  return (
    <form action={routeOnlyAdminAction}>
      <input name="payload" defaultValue="secret-route" />
      <button type="submit">Run route-only admin action</button>
    </form>
  );
}
