"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { api } from "@/lib/api";

// Sends the message to the API, which checks and stores it. It appears in /admin/messages.
export function ContactForm() {
  const formRef = useRef(null);
  const [status, setStatus] = useState("idle"); // idle, sending, sent or failed
  const [error, setError] = useState(null);
  const fields = error?.fields ?? {};

  // Take the visitor to the first field that needs a change.
  useEffect(() => {
    formRef.current?.querySelector("[aria-invalid=true]")?.focus();
  }, [error]);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    setError(null);
    try {
      await api("POST", "/messages", Object.fromEntries(new FormData(form)));
      form.reset();
      setStatus("sent");
    } catch (caught) {
      setError(caught);
      setStatus("failed");
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="grid gap-6">
      <Field label="Your name" name="name" autoComplete="name" error={fields.name} />
      <Field label="Your email" name="email" type="email" autoComplete="email" error={fields.email} />
      <Field
        label="Message"
        name="body"
        multiline
        hint="What are you building, and when do you need it?"
        error={fields.body}
      />
      <Button type="submit" disabled={status === "sending"} className="justify-self-start">
        {status === "sending" ? "Sending" : "Send message"}
      </Button>
      <p role="status" className="empty:hidden">
        {status === "sent" && "Your message was sent. I will reply by email."}
        {status === "failed" && Object.keys(fields).length === 0 && error.message}
      </p>
    </form>
  );
}
