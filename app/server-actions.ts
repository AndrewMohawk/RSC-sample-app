"use server";

import fs from "node:fs";
import path from "node:path";

export async function greetAction(name: string): Promise<string> {
  return `Hello, ${name}`;
}

export async function throwAction(body: string): Promise<void> {
  console.log("throwAction NODE_ENV", process.env.NODE_ENV);
  try {
    const serverNode = require.resolve(
      "next/dist/compiled/react-server-dom-turbopack/server.node",
    );
    const devFile = require.resolve(
      "next/dist/compiled/react-server-dom-turbopack/cjs/react-server-dom-turbopack-server.node.development.js",
    );
    console.log("rsc server node", serverNode, "cached", !!require.cache[serverNode]);
    console.log("rsc dev file", devFile, "cached", !!require.cache[devFile]);
  } catch (err) {
    console.log("rsc resolve err", err);
  }
  throw new Error(body);
}

export async function plainAction(formData: FormData): Promise<any> {
  const mem = process.memoryUsage();
  const maybeFile: any = formData as any;
  const fileInfo =
    maybeFile && typeof maybeFile.arrayBuffer === "function"
      ? { name: maybeFile.name, size: maybeFile.size, type: maybeFile.type }
      : null;
  console.log(
    "plainAction mem",
    mem.rss,
    "argType",
    typeof maybeFile,
    "ctor",
    maybeFile?.constructor?.name,
    "file",
    fileInfo,
  );
  return {
    from: "plain",
    secret: process.env.SECRET_TOKEN || "local-secret",
    note:
      formData && typeof (formData as any).get === "function"
        ? String((formData as any).get("note") || "")
        : "",
  };
}

export async function statefulAction(
  prevState: any,
  formData: FormData,
): Promise<any> {
  return {
    from: "stateful",
    prevState,
    note: String(formData.get("note") || ""),
  };
}

export async function privilegedCallbackAction(payload: any): Promise<void> {
  const resolved =
    payload instanceof FormData
      ? String(payload.get("payload") || "")
      : String(payload);
  const logPath = path.join(process.cwd(), "privileged-callback.log");
  fs.appendFileSync(logPath, `${resolved}\n`);
}

export async function returnPrivilegedCallbackDirect(): Promise<any> {
  return privilegedCallbackAction;
}

export async function returnPrivilegedCallbackObject(): Promise<any> {
  return { callback: privilegedCallbackAction };
}

export async function returnPrivilegedCallbackArray(): Promise<any> {
  return [privilegedCallbackAction];
}

export async function exposedCallbackAction(
  callbackOrForm: any,
  maybeForm?: FormData,
): Promise<void> {
  const formData =
    callbackOrForm instanceof FormData ? callbackOrForm : maybeForm;
  const callback =
    typeof callbackOrForm === "function" ? callbackOrForm : undefined;
  const payload = String(formData?.get("payload") || "");
  const logPath = path.join(process.cwd(), "exposed-callback.log");
  fs.appendFileSync(
    logPath,
    `payload=${payload} callback=${typeof callback}\n`,
  );
  if (typeof callback === "function") {
    await callback(payload);
  }
}
