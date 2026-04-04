const { decodeReplyFromAsyncIterable } = require("react-server-dom-webpack/server.node");

export async function POST(req: Request): Promise<Response> {
  const formData = await req.formData();
  async function* entries() {
    const files: Array<[string, File]> = [];
    const fields: Array<[string, string]> = [];
    for (const entry of formData.entries()) {
      const value = entry[1];
      if (typeof value === "string") {
        fields.push(entry as [string, string]);
      } else {
        files.push(entry as [string, File]);
      }
    }
    for (const entry of files) {
      yield entry as [string, string | File];
    }
    for (const entry of fields) {
      yield entry as [string, string | File];
    }
  }
  const started = Date.now();
  const memBefore = process.memoryUsage().rss;
  let result: any = null;
  let error: null | string = null;
  try {
    result = await decodeReplyFromAsyncIterable(entries(), {} as any);
  } catch (err: any) {
    error = err && err.message ? String(err.message) : String(err);
  }
  const memAfter = process.memoryUsage().rss;
  const durationMs = Date.now() - started;
  const count = Array.isArray(result) ? result.length : 0;
  return new Response(
    JSON.stringify({ count, durationMs, memBefore, memAfter, error }),
    {
      status: 200,
      headers: { "content-type": "application/json" },
    },
  );
}
