import { returnRouteOnlyAdminAction } from "../foreign-secret/actions";

export default function ForeignCallbackPage() {
  return (
    <form action={returnRouteOnlyAdminAction}>
      <button type="submit">Return route-only admin action</button>
    </form>
  );
}
