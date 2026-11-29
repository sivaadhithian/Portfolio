// Shared by the form (instant feedback) and the API route (the check that actually counts).

export interface ContactFields {
  name: string;
  email: string;
  subject: string;
  message: string;
}
export type ContactField = keyof ContactFields;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const LIMITS = { name: 100, email: 254, subject: 150, messageMin: 10, message: 5000, links: 3 } as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Trim, drop control characters, and (for single-line fields) collapse line breaks. */
export function clean(value: unknown, multiline = false): string {
  const s = typeof value === "string" ? value : "";
  const noCtl = s.replace(CONTROL_CHARS, "");
  return (multiline ? noCtl.replace(/\r\n?/g, "\n") : noCtl.replace(/[\r\n\t]+/g, " ")).trim();
}

export function validateContact(input: unknown): { ok: true; value: ContactFields } | { ok: false; errors: ContactErrors } {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const value: ContactFields = {
    name: clean(raw.name),
    email: clean(raw.email),
    subject: clean(raw.subject),
    message: clean(raw.message, true),
  };
  const errors: ContactErrors = {};

  if (!value.name) errors.name = "Please enter your name.";
  else if (value.name.length > LIMITS.name) errors.name = `Name must be ${LIMITS.name} characters or fewer.`;

  if (!value.email) errors.email = "Please enter your email address.";
  else if (value.email.length > LIMITS.email || !EMAIL_RE.test(value.email)) errors.email = "Please enter a valid email address.";

  if (!value.subject) errors.subject = "Please add a subject.";
  else if (value.subject.length > LIMITS.subject) errors.subject = `Subject must be ${LIMITS.subject} characters or fewer.`;

  if (value.message.length < LIMITS.messageMin) errors.message = `Please write at least ${LIMITS.messageMin} characters.`;
  else if (value.message.length > LIMITS.message) errors.message = `Message must be ${LIMITS.message} characters or fewer.`;
  else if ((value.message.match(/https?:\/\//gi) ?? []).length > LIMITS.links) errors.message = `Please include at most ${LIMITS.links} links.`;

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}
