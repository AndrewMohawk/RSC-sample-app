import { guardedAction } from "./actions";

export default function StrongPage() {
  return (
    <form action={guardedAction}>
      <input name="payload" defaultValue="strong" />
      <button type="submit">Run strong</button>
    </form>
  );
}
