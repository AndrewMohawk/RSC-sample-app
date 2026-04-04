import {
  returnPrivilegedCallbackArray,
  returnPrivilegedCallbackDirect,
  returnPrivilegedCallbackObject,
} from "../server-actions";

export default function CallbackPage() {
  return (
    <main>
      <form action={returnPrivilegedCallbackDirect}>
        <button type="submit">Return privileged callback directly</button>
      </form>
      <form action={returnPrivilegedCallbackObject}>
        <button type="submit">Return privileged callback inside object</button>
      </form>
      <form action={returnPrivilegedCallbackArray}>
        <button type="submit">Return privileged callback inside array</button>
      </form>
    </main>
  );
}
