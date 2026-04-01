import { NextRequest } from "next/server";

const globalState = globalThis as unknown as {
  __flightRegionUp?: boolean;
};

if (globalState.__flightRegionUp === undefined) {
  globalState.__flightRegionUp = true;
}

export async function GET(req: NextRequest) {
  const reset = req.nextUrl.searchParams.get("reset");
  if (reset === "1") {
    globalState.__flightRegionUp = true;
  }

  if (!globalState.__flightRegionUp) {
    return new Response("Region down", { status: 500 });
  }

  return new Response("Region OK", { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    const serverReference = req.headers.get("rsc-action");
    if (serverReference) {
      const [filepath, name] = serverReference.split("#");
      const mod = await import(filepath);
      const action = (mod as Record<string, unknown>)[name];
      const isServerRef =
        typeof action === "function" &&
        (action as { $$typeof?: symbol }).$$typeof ===
          Symbol.for("react.server.reference");
      if (!isServerRef) {
        globalState.__flightRegionUp = false;
        throw new Error("Invalid action");
      }
      return new Response("OK", { status: 200 });
    }

    // Progressive enhancement case: this throws for text/plain or malformed bodies.
    await req.formData();
    return new Response("OK", { status: 200 });
  } catch (err) {
    globalState.__flightRegionUp = false;
    throw err;
  }
}
