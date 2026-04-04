import { revalidateThenRedirect } from "./actions";

export const dynamic = "force-dynamic";

export default function RevalidateHeaderLeakPage() {
  return (
    <form action={revalidateThenRedirect}>
      <input name="payload" defaultValue="header-leak" />
      <input name="mode" defaultValue="tag" />
      <button type="submit">Revalidate and redirect</button>
    </form>
  );
}
