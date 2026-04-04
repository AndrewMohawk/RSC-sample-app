import { recordForwardedHeaders } from "./actions";

export const dynamic = "force-dynamic";

export default function HeaderProbePage() {
  return (
    <form action={recordForwardedHeaders}>
      <input name="payload" defaultValue="header-probe" />
      <button type="submit">Run header probe</button>
    </form>
  );
}
