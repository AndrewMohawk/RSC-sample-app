export async function GET(): Promise<Response> {
  const info = (globalThis as any).__deepStackInfo || null;
  return new Response(JSON.stringify(info), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}
