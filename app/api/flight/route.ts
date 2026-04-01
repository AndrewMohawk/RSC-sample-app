const state = globalThis as { __flightDown?: boolean };
state.__flightDown ??= false;

function isDown() {
  return state.__flightDown === true;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  if (url.searchParams.get("reset") === "1") {
    state.__flightDown = false;
  }
  return new Response("", { status: isDown() ? 500 : 200 });
}

export async function POST(req: Request) {
  try {
    const rsc = req.headers.get("rsc-action");
    if (rsc) {
      const [filepath, name] = rsc.split("#");
      const mod = (await import(filepath)) as Record<string, unknown>;
      const action = mod[name] as { $$typeof?: symbol } | undefined;
      if (action?.$$typeof !== Symbol.for("react.server.reference")) {
        throw new Error("Invalid action");
      }
      return new Response("");
    }
    await req.formData();
    return new Response("");
  } catch (err) {
    state.__flightDown = true;
    throw err;
  }
}
