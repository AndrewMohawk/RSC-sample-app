"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";

export async function revalidateThenRedirect(
  formData: FormData,
): Promise<never> {
  const payload = String(formData.get("payload") || "header-leak");
  const mode = String(formData.get("mode") || "tag");

  if (mode === "path") {
    revalidatePath("/revalidate-header-leak-target");
  } else {
    revalidateTag("header-leak-tag");
  }

  redirect(
    `/revalidate-header-leak-target?carrier=${encodeURIComponent(payload)}&mode=${encodeURIComponent(mode)}`,
  );
}
