"use server";

import fs from "node:fs";
import path from "node:path";
import { cookies, headers } from "next/headers";

export async function guardedAction(formData: FormData): Promise<void> {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const cookie = cookieStore.get("auth")?.value || "";
  const header = headerStore.get("x-auth") || "";
  if (cookie !== "1" || header !== "1") {
    throw new Error(`unauthorized cookie=${cookie} header=${header}`);
  }
  const payload = String(formData.get("payload") || "");
  const logPath = path.join(process.cwd(), "forwarded-auth.log");
  fs.appendFileSync(logPath, `ok:${payload}\n`);
}
