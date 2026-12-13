"use client";

import { useState } from "react";

export function ContactEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Copied");
    } catch {
      setStatus("Select the address to copy it manually.");
    }
  }

  return (
    <div className="contact-email">
      <span>{email}</span>
      <button type="button" onClick={copyEmail} onBlur={() => setStatus("")}>Copy email</button>
      <span role="status">{status}</span>
    </div>
  );
}
