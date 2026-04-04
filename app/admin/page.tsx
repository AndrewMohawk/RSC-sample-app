import { privilegedCallbackAction } from "../server-actions";

export default function AdminPage() {
  return (
    <form action={privilegedCallbackAction}>
      <input name="payload" defaultValue="admin" />
      <button type="submit">Run privileged</button>
    </form>
  );
}
