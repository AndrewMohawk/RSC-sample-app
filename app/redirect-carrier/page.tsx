import { redirectToForeignSecret } from "./actions";

export const dynamic = "force-dynamic";

export default function RedirectCarrierPage() {
  return (
    <form action={redirectToForeignSecret}>
      <input name="payload" defaultValue="redirect-carrier" />
      <button type="submit">Redirect to foreign secret</button>
    </form>
  );
}
