"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { LIMITS, validateContact, type ContactErrors, type ContactField, type ContactFields } from "@/lib/contact/validate";
import { cn } from "@/lib/utils";

type Status = "idle" | "sending" | "sent" | "error";
const EMPTY: ContactFields = { name: "", email: "", subject: "", message: "" };
const ORDER: ContactField[] = ["name", "email", "subject", "message"];

const inputCls =
  "w-full rounded-xl border bg-black/30 px-4 py-3.5 text-[15px] font-light text-white outline-none transition-colors placeholder:text-[#8d8f97] focus:border-white/70";

export default function ContactForm({ intro, fallbackEmail }: { intro: string; fallbackEmail: string }) {
  const [values, setValues] = useState<ContactFields>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [notice, setNotice] = useState("");
  const [trap, setTrap] = useState(""); // honeypot: real people never see or fill this
  const openedAt = useRef(0);
  const refs = useRef<Partial<Record<ContactField, HTMLInputElement | HTMLTextAreaElement | null>>>({});

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  const set = (field: ContactField, v: string) => {
    setValues((s) => ({ ...s, [field]: v }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    const check = validateContact(values);
    if (!check.ok) {
      setErrors(check.errors);
      setStatus("idle");
      const first = ORDER.find((f) => check.errors[f]);
      if (first) refs.current[first]?.focus();
      return;
    }
    setStatus("sending");
    setNotice("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: trap, elapsedMs: Date.now() - openedAt.current }),
        signal: AbortSignal.timeout(20_000),
      });
      const data: { ok?: boolean; errors?: ContactErrors; error?: string } = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus("sent");
        setValues(EMPTY);
        setErrors({});
        return;
      }
      if (res.status === 400 && data.errors) {
        setErrors(data.errors);
        setStatus("idle");
        return;
      }
      setStatus("error");
      // Friendly text only: never the server's own error text. The email fallback is added where the notice is shown.
      if (res.status === 429) setNotice("You've sent several messages already, so please give it a little while before trying again.");
      else if (data.error === "not_configured") setNotice("The contact form isn't switched on yet.");
      else setNotice("Sorry, something went wrong and your message wasn't sent. Please try again in a moment.");
    } catch {
      setStatus("error");
      setNotice("Sorry, I couldn't reach the server. Please check your connection and try again.");
    }
  }

  const field = (id: ContactField, label: string, placeholder: string, props: { type?: string; autoComplete?: string }) => (
    <div>
      <label htmlFor={`contact-${id}`} className="mb-2 block text-[15px] font-semibold">
        {label}
      </label>
      <input
        id={`contact-${id}`}
        name={id}
        ref={(el) => {
          refs.current[id] = el;
        }}
        value={values[id]}
        onChange={(e) => set(id, e.target.value)}
        placeholder={placeholder}
        maxLength={LIMITS[id]}
        aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `contact-${id}-error` : undefined}
        className={cn(inputCls, errors[id] ? "border-red-300/70" : "border-white/20")}
        {...props}
      />
      {errors[id] && (
        <p id={`contact-${id}-error`} className="mt-1.5 text-sm text-red-200">
          {errors[id]}
        </p>
      )}
    </div>
  );

  if (status === "sent") {
    return (
      <GlassCard className="grid place-items-center gap-3 p-10 text-center sm:p-14">
        <CheckCircle2 className="size-10 text-white" aria-hidden="true" />
        <h2 role="status" className="text-2xl font-semibold">
          Message sent
        </h2>
        <p className="font-light text-muted">Thanks for reaching out. I&apos;ll get back to you as soon as I can.</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="focus-ring mt-2 rounded-full border border-white/40 px-6 py-2.5 text-sm hover:bg-white/10"
        >
          Send another message
        </button>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-6 sm:p-8">
      <h2 className="text-2xl font-semibold">Send me a message</h2>
      <p className="mt-2 font-light leading-relaxed text-foreground/75">{intro}</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        {field("name", "Name", "Your name", { autoComplete: "name" })}
        {field("email", "Email", "your.email@example.com", { type: "email", autoComplete: "email" })}
        {field("subject", "Subject", "What's this about?", {})}
        <div>
          <label htmlFor="contact-message" className="mb-2 block text-[15px] font-semibold">
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            ref={(el) => {
              refs.current.message = el;
            }}
            value={values.message}
            onChange={(e) => set("message", e.target.value)}
            placeholder="Write your message here..."
            rows={5}
            maxLength={LIMITS.message}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "contact-message-error" : "contact-message-count"}
            className={cn(inputCls, "resize-y", errors.message ? "border-red-300/70" : "border-white/20")}
          />
          <div className="mt-1.5 flex justify-between gap-4 text-sm">
            {errors.message ? (
              <p id="contact-message-error" className="text-red-200">
                {errors.message}
              </p>
            ) : (
              <span />
            )}
            <span id="contact-message-count" className="text-muted">
              {values.message.length}/{LIMITS.message}
            </span>
          </div>
        </div>

        {/* Honeypot: hidden from people and screen readers; bots tend to fill it. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="contact-website">Leave this field empty</label>
          <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
        </div>

        {status === "error" && (
          <p role="alert" className="rounded-xl border border-red-300/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
            {notice || "Sorry, something went wrong and your message wasn't sent."}
            {fallbackEmail && (
              <>
                {" "}
                Or email me at{" "}
                <a href={`mailto:${fallbackEmail}`} className="focus-ring break-all font-medium underline underline-offset-2">
                  {fallbackEmail}
                </a>
                .
              </>
            )}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "sending"}
          className="focus-ring flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-[15px] font-medium text-black transition-colors hover:bg-white/85 disabled:opacity-60"
        >
          {status === "sending" ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Sending...
            </>
          ) : (
            <>
              Send Message <ArrowRight className="size-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </GlassCard>
  );
}
