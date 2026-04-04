import {
  publicForeignCallbackAction,
  routeOnlyAdminAction,
} from "../foreign-secret/actions";

export default function ForeignCallbackBoundPage() {
  const bound = (publicForeignCallbackAction as any).bind(
    null,
    routeOnlyAdminAction,
  );

  return (
    <form action={bound}>
      <input name="payload" defaultValue="foreign-bound" />
      <button type="submit">Run bound foreign callback</button>
    </form>
  );
}
