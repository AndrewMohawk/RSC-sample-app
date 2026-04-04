const { decodeReplyFromAsyncIterable, decodeAction } = require(
  "react-server-dom-webpack/server.node",
);

import fs from "node:fs";
import path from "node:path";

let cachedServerModuleMap: Record<string, any> | null = null;
let cachedModuleTable: Record<number, Record<string, any>> | null = null;

function getServerModuleMap(): Record<string, any> {
  if (cachedServerModuleMap) {
    return cachedServerModuleMap;
  }
  const manifestPath = path.join(
    process.cwd(),
    ".next",
    "server",
    "server-reference-manifest.json",
  );
  let manifest: any = {};
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
  } catch {
    manifest = {};
  }
  const nodeEntries = manifest.node || {};
  const map: Record<string, any> = {};
  const moduleTable: Record<number, Record<string, any>> = {};
  const actionExports = require("../../server-actions");
  for (const [id, entry] of Object.entries<any>(nodeEntries)) {
    const workers = entry?.workers || {};
    const firstWorker: any = Object.values(workers)[0];
    if (!firstWorker) {
      continue;
    }
    map[id] = {
      id: firstWorker.moduleId,
      name: id,
      chunks: [],
      async: !!firstWorker.async,
    };
    const moduleId = firstWorker.moduleId;
    if (!moduleTable[moduleId]) {
      moduleTable[moduleId] = {};
    }
    const exportName = entry.exportedName;
    if (typeof actionExports[exportName] === "function") {
      moduleTable[moduleId][id] = actionExports[exportName];
    }
  }
  cachedServerModuleMap = map;
  cachedModuleTable = moduleTable;
  return map;
}

function ensureNextRequire() {
  const g = globalThis as any;
  if (typeof g.__next_require__ === "function" && typeof g.__webpack_require__ === "function") {
    return;
  }
  if (!cachedModuleTable) {
    return;
  }
  g.__next_require__ = (id: number) => cachedModuleTable?.[id] || {};
  g.__webpack_require__ = g.__next_require__;
}

async function* parseEntries(
  stream: ReadableStream<Uint8Array>,
  formData: FormData,
  onCount: (count: number) => void,
): AsyncIterable<[string, string]> {
  const decoder = new TextDecoder();
  const reader = stream.getReader();
  let buffer = "";
  let count = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line) continue;
      const eq = line.indexOf("=");
      const name = eq === -1 ? line : line.slice(0, eq);
      const val = eq === -1 ? "" : line.slice(eq + 1);
      formData.append(name, val);
      count += 1;
      if (count % 100000 === 0) {
        onCount(count);
      }
      yield [name, val];
    }
  }

  if (buffer.length > 0) {
    const eq = buffer.indexOf("=");
    const name = eq === -1 ? buffer : buffer.slice(0, eq);
    const val = eq === -1 ? "" : buffer.slice(eq + 1);
    formData.append(name, val);
    count += 1;
    onCount(count);
    yield [name, val];
  } else {
    onCount(count);
  }
}

export async function POST(req: Request): Promise<Response> {
  if (!req.body) {
    return new Response("missing body", { status: 400 });
  }

  const serverModuleMap = getServerModuleMap();
  ensureNextRequire();
  const formData = new FormData();
  let fieldCount = 0;
  const onCount = (count: number) => {
    fieldCount = count;
  };

  const iterable = parseEntries(req.body, formData, onCount);

  const memBefore = process.memoryUsage();
  const started = Date.now();
  let decodeError: string | null = null;
  let rootType: string | null = null;
  try {
    const root = await decodeReplyFromAsyncIterable(iterable, serverModuleMap);
    rootType = Object.prototype.toString.call(root);
  } catch (err: any) {
    decodeError = err?.message ? String(err.message) : String(err);
  }
  const memAfterDecode = process.memoryUsage();

  let actionError: string | null = null;
  let actionRan = false;
  let boundMetaDecodeCount = 0;
  try {
    (global as any).__decodeBoundActionMetaDataCount = 0;
    const action = await decodeAction(formData, serverModuleMap);
    if (action) {
      actionRan = true;
      await action();
    }
    boundMetaDecodeCount =
      (global as any).__decodeBoundActionMetaDataCount || 0;
  } catch (err: any) {
    actionError = err?.message ? String(err.message) : String(err);
    boundMetaDecodeCount =
      (global as any).__decodeBoundActionMetaDataCount || 0;
  }
  const memAfterAction = process.memoryUsage();

  let memAfterGc: NodeJS.MemoryUsage | null = null;
  const gcAvailable = typeof (global as any).gc === "function";
  if (gcAvailable) {
    (global as any).gc();
    memAfterGc = process.memoryUsage();
  }

  const durationMs = Date.now() - started;
  const payload = {
    fieldCount,
    durationMs,
    rootType,
    gcAvailable,
    memBefore,
    memAfterDecode,
    memAfterAction,
    memAfterGc,
    decodeError,
    actionError,
    actionRan,
    boundMetaDecodeCount,
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}
