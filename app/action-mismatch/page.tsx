"use client";

import { useActionState } from "react";

import { plainAction, statefulAction } from "../server-actions";

const initialState = { count: 0 };

export default function ActionMismatchPage() {
  const [state, formAction] = useActionState(statefulAction, initialState);

  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>Action Mismatch Harness</h1>
      <form action={formAction}>
        <input name="note" defaultValue="stateful" />
        <button type="submit">Submit stateful</button>
      </form>
      <form action={plainAction}>
        <input name="note" defaultValue="plain" />
        <button type="submit">Submit plain</button>
      </form>
      <pre data-testid="state">{JSON.stringify(state)}</pre>
    </main>
  );
}
