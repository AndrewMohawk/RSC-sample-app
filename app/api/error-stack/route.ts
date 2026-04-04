import React from "react";

const { renderToReadableStream } = require(
  "react-server-dom-webpack/server.node",
);

export const runtime = "nodejs";

export async function POST(req: Request): Promise<Response> {
  const message = await req.text();

  function App(): React.ReactNode {
    throw new Error(message);
  }

  let stream: ReadableStream<Uint8Array>;
  try {
    stream = await renderToReadableStream(React.createElement(App), {});
  } catch (err: any) {
    const errorText = err?.message ? String(err.message) : String(err);
    return new Response(errorText, { status: 500 });
  }

  return new Response(stream, {
    status: 200,
    headers: { "content-type": "text/x-component" },
  });
}
