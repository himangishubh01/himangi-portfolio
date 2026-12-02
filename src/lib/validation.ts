/**
 * Contact-form validation. The SAME function runs in the browser (instant
 * feedback) and on the server (the real security boundary).
 */

export interface ContactFields {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export const LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  subject: { min: 3, max: 150 },
  message: { min: 10, max: 5000 },
} as const;

// Pragmatic email check: something@something.tld, no whitespace.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateContact(input: Partial<Record<keyof ContactFields, unknown>>): {
  valid: boolean;
  errors: ContactErrors;
  values: ContactFields;
} {
  const values: ContactFields = {
    name: asTrimmedString(input.name),
    email: asTrimmedString(input.email),
    subject: asTrimmedString(input.subject),
    message: asTrimmedString(input.message),
  };
  const errors: ContactErrors = {};

  if (!values.name) errors.name = "Please enter your full name.";
  else if (values.name.length < LIMITS.name.min) errors.name = "Name looks too short.";
  else if (values.name.length > LIMITS.name.max) errors.name = `Name must be under ${LIMITS.name.max} characters.`;

  if (!values.email) errors.email = "Please enter your email address.";
  else if (values.email.length > LIMITS.email.max || !EMAIL_RE.test(values.email))
    errors.email = "Please enter a valid email address.";

  if (!values.subject) errors.subject = "Please add a subject.";
  else if (values.subject.length < LIMITS.subject.min) errors.subject = "Subject looks too short.";
  else if (values.subject.length > LIMITS.subject.max)
    errors.subject = `Subject must be under ${LIMITS.subject.max} characters.`;

  if (!values.message) errors.message = "Please write a message.";
  else if (values.message.length < LIMITS.message.min)
    errors.message = `Message should be at least ${LIMITS.message.min} characters.`;
  else if (values.message.length > LIMITS.message.max)
    errors.message = `Message must be under ${LIMITS.message.max} characters.`;

  return { valid: Object.keys(errors).length === 0, errors, values };
}
