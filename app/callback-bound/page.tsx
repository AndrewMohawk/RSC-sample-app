import { exposedCallbackAction, privilegedCallbackAction } from "../server-actions";

export default function CallbackBoundPage() {
  const bound = (exposedCallbackAction as any).bind(
    null,
    privilegedCallbackAction,
  );
  return (
    <form action={bound}>
      <input name="payload" defaultValue="from-bound" />
      <button type="submit">Run bound</button>
    </form>
  );
}
