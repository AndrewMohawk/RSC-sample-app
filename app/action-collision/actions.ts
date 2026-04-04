"use server";

export async function statefulAction(prevState: any, formData: FormData) {
  console.log("statefulAction", prevState, formData.get("note"));
  return {
    from: "stateful",
    prevState,
    note: String(formData.get("note") || ""),
  };
}

export async function plainAction(formData: FormData) {
  return {
    from: "plain",
    note: String(formData.get("note") || ""),
  };
}

export async function collidingAction(
  role: "weak" | "strong",
  prevState: any,
  formData: FormData,
) {
  const note = String(formData.get("note") || "");
  const armed = role === "weak" ? true : Boolean(prevState?.armed);
  if (role === "strong") {
    if (!armed) {
      throw new Error(`strong guard blocked; armed=${String(prevState?.armed)}`);
    }
  }
  return {
    from: role,
    prevState,
    note,
    armed,
    privileged: role === "strong" && armed,
  };
}
