"use client";

import { useActionState } from "react";

import {
  runtimeBodyLimitAction,
  type RuntimeBodyLimitState,
} from "./actions";

const initialState: RuntimeBodyLimitState = {
  count: 0,
  note: "",
};

export default function ActionHarness({ label }: { label: string }) {
  const [state, formAction] = useActionState(runtimeBodyLimitAction, initialState);

  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>Runtime Body Limit Harness</h1>
      <p data-testid="runtime-label">{label}</p>
      <form action={formAction}>
        <input name="note" defaultValue={label} />
        <button type="submit">Submit</button>
      </form>
      <pre data-testid="state">{JSON.stringify(state)}</pre>
    </main>
  );
}
