"use server";

import { redirect } from "next/navigation";

export async function redirectToForeignSecret(
  formData: FormData,
): Promise<never> {
  const payload = String(formData.get("payload") || "redirect-carrier");
  const carrier = payload ? `?carrier=${encodeURIComponent(payload)}` : "";
  redirect(`/foreign-secret${carrier}`);
}
