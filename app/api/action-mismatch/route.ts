const {
  decodeReplyFromAsyncIterable,
  decodeAction,
  decodeFormState,
} = require("next/dist/compiled/react-server-dom-turbopack/server.node");

import fs from "node:fs";
import path from "node:path";

let cachedServerModuleMap: Record<string, any> | null = null;
let cachedModuleId: number | null = null;
let cachedActionExportMap: Record<string, string> | null = null;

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
  const exportMap: Record<string, string> = {};
  for (const [id, entry] of Object.entries<any>(nodeEntries)) {
    const workers = entry?.workers || {};
    const firstWorker: any = Object.values(workers)[0];
    if (!firstWorker) {
      continue;
    }
    if (entry.exportedName === "plainAction" || entry.exportedName === "statefulAction") {
      cachedModuleId = firstWorker.moduleId;
      exportMap[id] = entry.exportedName;
    }
    map[id] = {
      id: firstWorker.moduleId,
      name: id,
      chunks: [],
      async: !!firstWorker.async,
    };
  }
  cachedServerModuleMap = map;
  cachedActionExportMap = exportMap;
  return map;
}

function ensureNextRequire(moduleId: number | null) {
  const g = globalThis as any;
  if (typeof g.__next_require__ === "function") {
    return;
  }
  if (moduleId == null) {
    return;
  }
  const actionExports = require("../../server-actions");
  const moduleExports: Record<string, any> = {};
  const exportMap = cachedActionExportMap || {};
  for (const [hash, name] of Object.entries(exportMap)) {
    if (typeof actionExports[name] === "function") {
      moduleExports[hash] = actionExports[name];
    }
  }
  const moduleTable: Record<number, any> = { [moduleId]: moduleExports };
  g.__next_require__ = (id: number) => moduleTable[id];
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
  ensureNextRequire(cachedModuleId);
  const formData = new FormData();
  let fieldCount = 0;
  const onCount = (count: number) => {
    fieldCount = count;
  };

  const iterable = parseEntries(req.body, formData, onCount);

  let decodeError: string | null = null;
  try {
    await decodeReplyFromAsyncIterable(iterable, serverModuleMap);
  } catch (err: any) {
    decodeError = err?.message ? String(err.message) : String(err);
  }

  let actionError: string | null = null;
  let actionRan = false;
  let actionResult: any = null;
  try {
    const action = await decodeAction(formData, serverModuleMap);
    if (action) {
      actionRan = true;
      actionResult = await action();
    }
  } catch (err: any) {
    actionError = err?.message ? String(err.message) : String(err);
  }

  let formState: any = null;
  let formStateError: string | null = null;
  try {
    formState = await decodeFormState(actionResult, formData, serverModuleMap);
  } catch (err: any) {
    formStateError = err?.message ? String(err.message) : String(err);
  }

  const payload = {
    fieldCount,
    decodeError,
    actionRan,
    actionError,
    actionResult,
    formState,
    formStateError,
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}
