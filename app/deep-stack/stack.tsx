const DEFAULT_DEPTH = 4000;
const MAX_DEPTH = 8000;

if (process.env.NODE_ENV !== "production") {
  // Capture deep stacks for dev-mode parsing overhead tests.
  Error.stackTraceLimit = MAX_DEPTH;
}

type DeepStackInfo = {
  depth: number;
  frames: number;
  bytes: number;
  head: string[];
};

const INFO_PATH =
  "/work/audit/artifacts/poc/2026-02-23__react__33-VALID/stack_info.json";

function recordStack(depth: number, stack: string | undefined) {
  const lines = stack ? stack.split("\n") : [];
  const info: DeepStackInfo = {
    depth,
    frames: lines.length,
    bytes: stack ? stack.length : 0,
    head: lines.slice(0, 5),
  };
  (globalThis as any).__deepStackInfo = info;
  try {
    const fs = require("node:fs");
    fs.writeFileSync(INFO_PATH, JSON.stringify(info));
  } catch {
    // Ignore file write issues; this is only for local validation.
  }
}

export function resolveDepth(value: string | undefined): number {
  if (!value) return DEFAULT_DEPTH;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return DEFAULT_DEPTH;
  if (parsed < 1) return 1;
  if (parsed > MAX_DEPTH) return MAX_DEPTH;
  return parsed;
}

function Boom({ depth }: { depth: number }): never {
  const err = new Error("deep-stack boom");
  recordStack(depth, err.stack);
  throw err;
}

function Layer({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function DeepStack({ depth }: { depth: number }) {
  let node: React.ReactNode = <Boom depth={depth} />;
  for (let i = 0; i < depth; i += 1) {
    node = <Layer>{node}</Layer>;
  }
  return <>{node}</>;
}
