"use server";

export type RuntimeBodyLimitState = {
  count: number;
  note: string;
};

export async function runtimeBodyLimitAction(
  prevState: RuntimeBodyLimitState,
  formData: FormData,
): Promise<RuntimeBodyLimitState> {
  return {
    count: Number(prevState?.count || 0) + 1,
    note: String(formData.get("note") || ""),
  };
}
