"use client";

import { useActionState } from "react";

import { collidingAction, plainAction, statefulAction } from "./actions";

type Props = {
  k1?: string;
  k2?: string;
  k3?: string;
  keys?: string[];
  permalink?: string;
  multi?: boolean;
  guarded?: boolean;
};

const initialA = { from: "init", id: "A", count: 0 };
const initialB = { from: "init", id: "B", count: 0 };
const initialC = { from: "init", id: "C", count: 0 };

function ActionStateBlock({
  id,
  action,
  initialState,
  defaultNote,
  permalink,
}: {
  id: string;
  action: (prevState: any, formData: FormData) => Promise<any> | any;
  initialState: any;
  defaultNote: string;
  permalink?: string;
}) {
  const [state, formAction] = useActionState(action, initialState, permalink);
  return (
    <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 12 }}>
      <h2>Block {id}</h2>
      <form action={formAction} data-testid={`form-${id}`}>
        <input name="note" defaultValue={defaultNote} />
        <button type="submit">Submit {id}</button>
      </form>
      <pre data-testid={`state-${id}`}>{JSON.stringify(state)}</pre>
    </section>
  );
}

function MultiHookBlock({
  permalink,
}: {
  permalink?: string;
}) {
  const multiInitA = { from: "init", prevState: null, note: "init-A" };
  const multiInitB = { from: "init", prevState: null, note: "init-B" };
  const multiInitC = { from: "init", prevState: null, note: "init-C" };
  const [stateA, actionA] = useActionState(statefulAction, multiInitA, permalink);
  const [stateB, actionB] = useActionState(statefulAction, multiInitB, permalink);
  const [stateC, actionC] = useActionState(statefulAction, multiInitC, permalink);
  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>useActionState Multi-Hook Harness</h1>
      <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 12 }}>
        <h2>Block A</h2>
        <form action={actionA} data-testid="form-A">
          <input name="note" defaultValue="stateful-A" />
          <button type="submit">Submit A</button>
        </form>
        <pre data-testid="state-A">{JSON.stringify(stateA)}</pre>
      </section>
      <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 12 }}>
        <h2>Block B</h2>
        <form action={actionB} data-testid="form-B">
          <input name="note" defaultValue="stateful-B" />
          <button type="submit">Submit B</button>
        </form>
        <pre data-testid="state-B">{JSON.stringify(stateB)}</pre>
      </section>
      <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 12 }}>
        <h2>Block C</h2>
        <form action={actionC} data-testid="form-C">
          <input name="note" defaultValue="stateful-C" />
          <button type="submit">Submit C</button>
        </form>
        <pre data-testid="state-C">{JSON.stringify(stateC)}</pre>
      </section>
    </main>
  );
}

function GuardedCollisionBlock({ permalink }: { permalink?: string }) {
  const weakInit = { from: "init", armed: false };
  const strongInit = { from: "init", armed: false };
  const [weakState, weakAction] = useActionState(
    collidingAction.bind(null, "weak"),
    weakInit,
    permalink,
  );
  const [strongState, strongAction] = useActionState(
    collidingAction.bind(null, "strong"),
    strongInit,
    permalink,
  );
  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>useActionState Guarded Collision Harness</h1>
      <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 12 }}>
        <h2>Weak Block</h2>
        <form action={weakAction} data-testid="form-weak">
          <input name="note" defaultValue="weak-note" />
          <button type="submit">Submit Weak</button>
        </form>
        <pre data-testid="state-weak">{JSON.stringify(weakState)}</pre>
      </section>
      <section style={{ border: "1px solid #ddd", padding: 12, marginBottom: 12 }}>
        <h2>Strong Block</h2>
        <form action={strongAction} data-testid="form-strong">
          <input name="note" defaultValue="strong-note" />
          <button type="submit">Submit Strong</button>
        </form>
        <pre data-testid="state-strong">{JSON.stringify(strongState)}</pre>
      </section>
    </main>
  );
}

export default function CollisionClient({
  k1,
  k2,
  k3,
  keys,
  permalink,
  multi,
  guarded,
}: Props) {
  const normalizedPermalink = permalink
    ? permalink.startsWith("/")
      ? permalink
      : `/action-collision?permalink=${encodeURIComponent(permalink)}`
    : undefined;
  if (multi) {
    return <MultiHookBlock permalink={normalizedPermalink} />;
  }
  if (guarded) {
    return <GuardedCollisionBlock permalink={normalizedPermalink} />;
  }
  const blocks =
    keys && keys.length > 0
      ? keys.map((keyValue, index) => ({
          key: keyValue,
          id: `K${index}`,
          action: statefulAction,
          initialState: { from: "init", id: `K${index}`, count: 0 },
          defaultNote: `stateful-${keyValue}`,
          permalink: normalizedPermalink,
        }))
      : [
          {
            key: k1 || "jesx72c",
            id: "A",
            action: statefulAction,
            initialState: initialA,
            defaultNote: "stateful-A",
            permalink: normalizedPermalink,
          },
          {
            key: k2 || "4er4yva",
            id: "B",
            action: statefulAction,
            initialState: initialB,
            defaultNote: "stateful-B",
            permalink: normalizedPermalink,
          },
          {
            key: k3 || k1 || "alpha",
            id: "C",
            action: plainAction as any,
            initialState: initialC,
            defaultNote: "plain-C",
            permalink: normalizedPermalink,
          },
        ];

  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>useActionState Collision Harness</h1>
      {blocks.map((block) => (
        <ActionStateBlock
          key={block.key}
          id={block.id}
          action={block.action}
          initialState={block.initialState}
          defaultNote={block.defaultNote}
          permalink={block.permalink}
        />
      ))}
    </main>
  );
}
