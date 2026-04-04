import React from "react";

const { renderToReadableStream } = require(
  "react-server-dom-webpack/server.node",
);

export const runtime = "nodejs";

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const sizeParam = url.searchParams.get("size") ?? "0";
  const size = Number(sizeParam);
  const bytes = Number.isFinite(size) && size > 0 ? Math.floor(size) : 0;

  const buffer = Buffer.alloc(bytes);
  const blob = new Blob([buffer], { type: "application/octet-stream" });

  let stream: ReadableStream<Uint8Array>;
  try {
    stream = await renderToReadableStream({ size: bytes, blob }, {});
  } catch (err: any) {
    const errorText = err?.message ? String(err.message) : String(err);
    return new Response(errorText, { status: 500 });
  }

  return new Response(stream, {
    status: 200,
    headers: { "content-type": "text/x-component" },
  });
}
