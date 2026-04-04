"use client";

import { useState } from "react";
import { greetAction, throwAction } from "./server-actions";

export default function ClientForm() {
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "");
    const res = await greetAction(name);
    setResult(res);
  }

  async function onThrow(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const body = String(formData.get("body") || "");
    try {
      await throwAction(body);
    } catch (err: any) {
      setError(err?.message || String(err));
    }
  }

  return (
    <>
      <form onSubmit={onSubmit}>
        <input name="name" placeholder="name" />
        <button type="submit">Submit</button>
        {result ? <div>{result}</div> : null}
      </form>
      <form onSubmit={onThrow}>
        <textarea name="body" placeholder="error body" />
        <button type="submit">Throw</button>
        {error ? <div>{error}</div> : null}
      </form>
    </>
  );
}
