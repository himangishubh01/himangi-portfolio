"use client";

import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { useRef, useState } from "react";
import { profile } from "@/config/profile";
import { cn } from "@/lib/utils";
import { LIMITS, validateContact } from "@/lib/validation";
import type { ContactErrors, ContactFields } from "@/lib/validation";
import { buttonStyles } from "../ui/button-styles";

type Status = "idle" | "sending" | "success" | "error";

const EMPTY: ContactFields = { name: "", email: "", subject: "", message: "" };

const inputClass =
  "w-full border-0 border-b bg-transparent px-0 py-2.5 text-base text-fg placeholder:text-muted/60 transition-colors focus:border-accent focus:outline-none focus:shadow-[0_1px_0_0_rgb(var(--accent))]";

export function ContactForm() {
  const [values, setValues] = useState<ContactFields>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMessage, setServerMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  // When the form first appeared — the server rejects instant (bot-speed) submissions.
  const startedAt = useRef<number>(Date.now());
  const formRef = useRef<HTMLFormElement>(null);

  const setField = (field: keyof ContactFields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;

    const result = validateContact(values);
    if (!result.valid) {
      setErrors(result.errors);
      setStatus("idle");
      // Move focus to the first invalid field for keyboard and screen-reader users
      const first = (["name", "email", "subject", "message"] as const).find((f) => result.errors[f]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setErrors({});
    setStatus("sending");
    setServerMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.values, website: honeypot, startedAt: startedAt.current }),
      });
      const data: { ok?: boolean; error?: string; fieldErrors?: ContactErrors } = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        setStatus("success");
        setValues(EMPTY);
        startedAt.current = Date.now();
        return;
      }

      if (data.fieldErrors) setErrors(data.fieldErrors);
      setServerMessage(data.error ?? "Something went wrong. Please try again.");
      setStatus("error");
    } catch {
      setServerMessage("The message couldn't be sent. Check your connection and try again.");
      setStatus("error");
    }
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="relative space-y-5" aria-label="Contact form">
      {/* Honeypot: invisible to people, tempting to bots. Must stay empty. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 sm:gap-8">
        <Field id="name" label="Full name" error={errors.name}>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={LIMITS.name.max}
            value={values.name}
            onChange={setField("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={cn(inputClass, errors.name ? "border-red-500" : "border-line/40")}
          />
        </Field>
        <Field id="email" label="Email address" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            maxLength={LIMITS.email.max}
            value={values.email}
            onChange={setField("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={cn(inputClass, errors.email ? "border-red-500" : "border-line/40")}
          />
        </Field>
      </div>

      <Field id="subject" label="Subject" error={errors.subject}>
        <input
          id="subject"
          name="subject"
          type="text"
          maxLength={LIMITS.subject.max}
          value={values.subject}
          onChange={setField("subject")}
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={errors.subject ? "subject-error" : undefined}
          className={cn(inputClass, errors.subject ? "border-red-500" : "border-line/40")}
        />
      </Field>

      <Field id="message" label="Message" error={errors.message}>
        <textarea
          id="message"
          name="message"
          rows={4}
          maxLength={LIMITS.message.max}
          value={values.message}
          onChange={setField("message")}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={cn(inputClass, "resize-y", errors.message ? "border-red-500" : "border-line/40")}
        />
      </Field>

      <button type="submit" disabled={status === "sending"} className={buttonStyles("primary", "lg")}>
        {status === "sending" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            Send Message
          </>
        )}
      </button>

      {/* Status messages are announced to screen readers */}
      <div aria-live="polite" className="min-h-[1.5rem]">
        {status === "success" && (
          <p className="flex items-start gap-2.5 border-l-2 border-accent pl-4 text-base">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
            Message sent. Thank you, I&apos;ll reply soon.
          </p>
        )}
        {status === "error" && (
          <p role="alert" className="flex items-start gap-2.5 border-l-2 border-red-500 pl-4 text-base">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" aria-hidden="true" />
            <span>
              {serverMessage} You can also email{" "}
              <a href={`mailto:${profile.email}`} className="text-accent underline">
                {profile.email}
              </a>
              .
            </span>
          </p>
        )}
      </div>
    </form>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-muted">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
