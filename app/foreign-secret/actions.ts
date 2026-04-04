"use server";

import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";

export async function routeOnlyAdminAction(formData: FormData): Promise<void> {
  const cookieStore = await cookies();
  const role = cookieStore.get("role")?.value || "";
  const payload = String(formData.get("payload") || "");
  const logPath = path.join(process.cwd(), "foreign-route-only.log");
  fs.appendFileSync(logPath, `role=${role} payload=${payload}\n`);
}

export async function returnRouteOnlyAdminAction(): Promise<any> {
  return routeOnlyAdminAction;
}

export async function publicForeignCallbackAction(
  callbackOrForm: any,
  maybeForm?: FormData,
): Promise<void> {
  const formData =
    callbackOrForm instanceof FormData ? callbackOrForm : maybeForm;
  const callback =
    typeof callbackOrForm === "function" ? callbackOrForm : undefined;
  const payload = String(formData?.get("payload") || "");
  const logPath = path.join(process.cwd(), "foreign-public-wrapper.log");
  fs.appendFileSync(
    logPath,
    `payload=${payload} callback=${typeof callback}\n`,
  );
  if (typeof callback === "function" && formData instanceof FormData) {
    await callback(formData);
  }
}
