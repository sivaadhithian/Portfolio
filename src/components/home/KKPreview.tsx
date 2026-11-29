"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowUp, Maximize2, Minimize2, Sparkles } from "lucide-react";
import { EMAIL, KK_SUGGESTIONS } from "@/content/content";
import { cn } from "@/lib/utils";

interface Msg {
  id: number;
  role: "user" | "kk";
  text: string;
  /** A notice (error, limit) rather than an answer. Never sent back to the server as conversation. */
  notice?: boolean;
}

const MAX_LEN = 500;
const REQUEST_TIMEOUT_MS = 30_000;
const HISTORY_SENT = 6;

/** What KK says when something goes wrong. Friendly and short; the email fallback is added where the notice is shown. */
const NOTICE = {
  notConfigured: "I'm not switched on yet, so I can't answer right now.",
  rateLimited: "I've answered a lot of questions, so I need a short break.",
  timeout: "That took too long to answer.",
  failed: "Sorry, I couldn't answer that just now. Please try again in a moment.",
  offline: "Sorry, I couldn't reach the server. Please check your connection and try again.",
} as const;

/** Asks the server. Always resolves to friendly text to show; never throws, never shows a raw error or a blank reply. */
async function ask(message: string, history: Msg[], signal: AbortSignal): Promise<{ text: string; notice: boolean }> {
  try {
    const res = await fetch("/api/kk", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        message,
        history: history.filter((m) => !m.notice).slice(-HISTORY_SENT).map((m) => ({ role: m.role, text: m.text })),
      }),
      signal,
    });
    const data = (await res.json().catch(() => ({}))) as { reply?: unknown; error?: unknown };
    if (res.ok && typeof data.reply === "string" && data.reply.trim()) return { text: data.reply.trim(), notice: false };
    if (data.error === "not_configured") return { text: NOTICE.notConfigured, notice: true };
    if (res.status === 429) return { text: NOTICE.rateLimited, notice: true };
    return { text: NOTICE.failed, notice: true };
  } catch (e) {
    const timedOut = e instanceof DOMException && (e.name === "AbortError" || e.name === "TimeoutError");
    return { text: timedOut ? NOTICE.timeout : NOTICE.offline, notice: true };
  }
}

function Avatar({ className, intro = false }: { className?: string; intro?: boolean }) {
  return (
    <span
      {...(intro ? { "data-intro-b": "" } : {})}
      className={cn(
        "grid shrink-0 place-items-center rounded-full border border-white/30 bg-white/10 font-semibold tracking-wide",
        className,
      )}
    >
      <span {...(intro ? { "data-intro-s": "" } : {})}>KK</span>
    </span>
  );
}

export default function KKPreview() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [value, setValue] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [typing, setTyping] = useState(false);
  const nextId = useRef(1);
  const abort = useRef<AbortController | null>(null);
  const logEnd = useRef<HTMLDivElement>(null);

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    logEnd.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [msgs, typing]);

  async function send(raw: string) {
    const text = raw.trim().slice(0, MAX_LEN);
    if (!text || typing) return;
    const history = msgs;
    setMsgs((m) => [...m, { id: nextId.current++, role: "user", text }]);
    setValue("");
    setTyping(true);
    const controller = new AbortController();
    abort.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    const reply = await ask(text, history, controller.signal);
    window.clearTimeout(timeout);
    setMsgs((m) => [...m, { id: nextId.current++, role: "kk", text: reply.text, notice: reply.notice }]);
    setTyping(false);
  }

  const showLog = msgs.length > 0 || typing;

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="KK, Sivaadhithian's assistant"
        data-intro-b=""
        className="flower-card relative w-full max-w-[620px] overflow-hidden rounded-[28px] border border-white/15 bg-gradient-to-b from-white/[0.10] to-white/[0.03] p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />

        <div className="flex items-center gap-3.5">
          <div className="relative">
            <Avatar intro className="size-12 text-sm" />
            <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[#101012] bg-white/70" />
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <b data-intro-s="" className="block text-lg font-medium">Hi, I am KK</b>
            <span data-intro-s="" className="mt-0.5 block text-sm font-light text-muted">
              Sivaadhithian&apos;s Assistant
            </span>
          </div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? "Collapse chat" : "Expand chat"}
            aria-expanded={expanded}
            className="focus-ring rounded-full p-2 text-foreground/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            {expanded ? <Minimize2 className="size-[18px]" /> : <Maximize2 className="size-[18px]" />}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {KK_SUGGESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              data-intro-b=""
              onClick={() => send(q)}
              disabled={typing}
              className="flower-chip focus-ring group inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3 py-2 text-[13.5px] font-light text-foreground/90 transition-colors hover:border-white/45 hover:bg-white/15 disabled:opacity-50"
            >
              <Sparkles className="size-3.5 text-white/50 transition-colors group-hover:text-white" aria-hidden="true" />
              <span data-intro-s="">{q}</span>
            </button>
          ))}
        </div>

        <AnimatePresence initial={false}>
          {showLog && (
            <motion.div
              key="log"
              role="log"
              aria-live="polite"
              aria-busy={typing}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
              className="overflow-hidden"
            >
              <div className={cn("mt-4 space-y-3 overflow-y-auto pr-1", expanded ? "max-h-72" : "max-h-36")}>
                {msgs.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={cn("flex items-end gap-2", m.role === "user" && "justify-end")}
                  >
                    {m.role === "kk" && <Avatar className="size-7 text-[10px]" />}
                    <div
                      className={cn(
                        "max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                        m.role === "user"
                          ? "rounded-br-md bg-white font-normal text-black"
                          : "rounded-bl-md border border-white/10 bg-black/40 font-light text-foreground/90",
                      )}
                    >
                      <span className="sr-only">{m.role === "user" ? "You: " : "KK: "}</span>
                      {m.text}
                      {m.notice && EMAIL && (
                        <>
                          {" "}
                          You can also email Siva at{" "}
                          <a href={`mailto:${EMAIL}`} className="focus-ring break-all underline underline-offset-2 hover:text-white">
                            {EMAIL}
                          </a>
                          .
                        </>
                      )}
                    </div>
                  </motion.div>
                ))}
                {typing && (
                  <div className="flex items-end gap-2" aria-label="KK is typing">
                    <Avatar className="size-7 text-[10px]" />
                    <div className="flex gap-1 rounded-2xl rounded-bl-md border border-white/10 bg-black/40 px-4 py-3.5">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          className="size-1.5 rounded-full bg-white/70"
                          animate={{ opacity: [0.25, 1, 0.25] }}
                          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
                        />
                      ))}
                    </div>
                  </div>
                )}
                <div ref={logEnd} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form
          data-intro-b=""
          onSubmit={(e) => {
            e.preventDefault();
            send(value);
          }}
          className="mt-4 flex items-center gap-2 rounded-full border border-white/25 bg-black/30 py-1.5 pl-5 pr-1.5 transition-colors focus-within:border-white/60"
        >
          <input
            value={value}
            onChange={(e) => setValue(e.target.value.slice(0, MAX_LEN))}
            placeholder="Ask me anything about Siva..."
            aria-label="Message KK"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-[15px] font-light text-white outline-none placeholder:text-[#9d9fa7]"
          />
          <button
            type="submit"
            aria-label="Send message"
            disabled={!value.trim() || typing}
            className="flower-btn focus-ring grid size-10 shrink-0 place-items-center rounded-full bg-white text-black transition-opacity hover:bg-white/85 disabled:opacity-35"
          >
            <ArrowUp className="size-[18px]" aria-hidden="true" />
          </button>
        </form>
        <p className="mt-3 text-center text-[11px] tracking-wide text-muted/80">KK answers only from Siva&apos;s portfolio and can make mistakes.</p>
      </section>
    </MotionConfig>
  );
}
