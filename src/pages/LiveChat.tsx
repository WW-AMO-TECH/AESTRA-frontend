import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Headset, MessageCircle, Send, X } from "lucide-react";
import axios from "@/api/axios";
import { useAuth } from "@/context/AuthContext";

/* ---------- TYPES ---------- */

type Role = "user" | "ai" | "agent" | "system";
type Mode = "ai" | "waiting" | "human";

type Msg = { id: string | number; role: Role; text: string; name?: string };

/** Every API call answers with this shape. */
type Sync = {
  conversation_id: string;
  mode: Mode;
  messages: Msg[]; // only NEW messages (ids are increasing numbers)
  agent_name?: string | null;
  suggest_human?: boolean; // AI says "this needs a person"
};

type ChatApi = {
  start: (id?: string) => Promise<Sync>;
  send: (id: string, text: string) => Promise<Sync>;
  poll: (id: string, afterId: number) => Promise<Sync>;
  handoff: (id: string) => Promise<Sync>;
};

/* ---------- REAL API (Laravel) ---------- */

const httpApi: ChatApi = {
  start: (id) => axios.post("/chat/start", { conversation_id: id }).then((r) => r.data),
  send: (id, message) => axios.post(`/chat/${id}/messages`, { message }).then((r) => r.data),
  poll: (id, after) => axios.get(`/chat/${id}`, { params: { after } }).then((r) => r.data),
  handoff: (id) => axios.post(`/chat/${id}/handoff`).then((r) => r.data),
};

/* ---------- DEMO API (no backend needed, for previewing the UI) ---------- */

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const demoApi = (): ChatApi => {
  let seq = 0;
  let mode: Mode = "ai";
  const log: Msg[] = [];

  const push = (role: Role, text: string, name?: string) => {
    const m = { id: ++seq, role, text, name };
    log.push(m);
    return m;
  };
  const since = (after: number) => log.filter((m) => Number(m.id) > after);
  const snap = (messages: Msg[], extra: Partial<Sync> = {}): Sync => ({
    conversation_id: "demo",
    mode,
    messages,
    agent_name: mode === "human" ? "Chioma" : null,
    ...extra,
  });

  const answer = (q: string): [string, boolean] => {
    const t = q.toLowerCase();
    if (/human|agent|person|refund|complain/.test(t))
      return ["I'm sorry about that. A support agent can look into it properly.", true];
    if (/track|order/.test(t))
      return ["Open your Dashboard → Tracking tab to see where your order is right now.", false];
    if (/return/.test(t))
      return ["We offer a 7-day return window (3 days for refurbished items).", false];
    if (/deliver|ship/.test(t))
      return ["Lagos takes 1–2 business days, other states 3–5 business days.", false];
    if (/pay/.test(t))
      return ["We accept cards (Visa, Mastercard) and bank transfers, all securely encrypted.", false];
    return ["I'm not fully sure about that one. Would you like to talk to a person?", true];
  };

  return {
    start: async () => {
      if (!log.length) push("ai", "Hi! I'm the SHOP2EASY assistant. How can I help you today?");
      return snap(since(0));
    },
    send: async (_id, text) => {
      const mine = push("user", text);
      if (mode !== "ai") return snap([mine]);
      await sleep(900);
      const [reply, suggest] = answer(text);
      return snap([mine, push("ai", reply)], { suggest_human: suggest });
    },
    poll: async (_id, after) => snap(since(after)),
    handoff: async () => {
      mode = "waiting";
      const note = push("system", "Connecting you to a support agent…");
      setTimeout(() => {
        mode = "human";
        push("system", "Chioma joined the chat");
        push("agent", "Hi! I'm Chioma from SHOP2EASY support. How can I help?", "Chioma");
      }, 3500);
      setTimeout(() => {
        push("agent", "Glad I could help! I'll hand you back to our assistant now.", "Chioma");
        mode = "ai";
        push("system", "You're chatting with our AI assistant again.");
      }, 14000);
      return snap([note], { suggest_human: false });
    },
  };
};

/* ---------- SMALL HELPERS ---------- */

const KEY = "s2e_chat_id";
const store = {
  get: () => { try { return localStorage.getItem(KEY); } catch { return null; } },
  set: (v: string) => { try { localStorage.setItem(KEY, v); } catch { /* ignore */ } },
};

const QUICK = ["Track my order", "Return policy", "Delivery time", "Payment options"];

const TypingDots = () => (
  <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-md border border-border/60 bg-card px-4 py-3">
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/60 motion-reduce:animate-none"
        style={{ animationDelay: `${i * 0.15}s` }}
      />
    ))}
  </div>
);

/* ---------- WIDGET ---------- */

type Props = {
  /** Run without a backend (fake AI + fake agent) to preview the design. */
  demo?: boolean;
  /** Name shown while the AI is answering. */
  assistantName?: string;
};

const LiveChat = ({ demo = false, assistantName = "SHOP2EASY AI Assistant" }: Props) => {
  const api = useMemo(() => (demo ? demoApi() : httpApi), [demo]);
  const { user } = useAuth() as { user?: { name?: string } | null };

  const [open, setOpen] = useState(false);
  const [convId, setConvId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("ai");
  const [agent, setAgent] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [suggest, setSuggest] = useState(false);
  const [unread, setUnread] = useState(0);
  const [failed, setFailed] = useState(false);
  const [teaser, setTeaser] = useState(false);

  const msgsRef = useRef(msgs);
  const openRef = useRef(open);
  const booting = useRef(false);
  const cursor = useRef(0); // newest id we got from the server via start/poll
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  msgsRef.current = msgs;
  openRef.current = open;

  /* Merge a server response into local state.
     Only start/poll responses move the cursor: a send() reply holds just our own
     messages, and moving the cursor there could skip an agent message that arrived first. */
  const apply = useCallback((s: Sync, moveCursor = false) => {
    if (moveCursor) {
      cursor.current = Math.max(cursor.current, ...s.messages.map((m) => Number(m.id) || 0));
    }
    setConvId(s.conversation_id);
    setMode(s.mode);
    setAgent(s.agent_name ?? null);
    if (s.mode !== "ai") setSuggest(false);
    else if (s.suggest_human !== undefined) setSuggest(s.suggest_human);

    const known = new Set(msgsRef.current.map((m) => String(m.id)));
    const fresh = s.messages.filter((m) => !known.has(String(m.id)));
    if (!fresh.length) return;

    setMsgs((prev) => [...prev, ...fresh]);
    if (!openRef.current) setUnread((n) => n + fresh.filter((m) => m.role !== "user").length);
  }, []);

  const boot = useCallback(async () => {
    if (booting.current) return;
    booting.current = true;
    setFailed(false);
    try {
      const s = await api.start(demo ? undefined : store.get() ?? undefined);
      if (!demo) store.set(s.conversation_id);
      apply(s, true);
    } catch {
      setFailed(true);
    } finally {
      booting.current = false;
    }
  }, [api, apply, demo]);

  /* Restore an existing conversation after a page change / refresh. */
  useEffect(() => {
    if (!demo && store.get()) boot();
  }, [boot, demo]);

  /* Small "need help?" nudge, once per session. */
  useEffect(() => {
    let seen = false;
    try { seen = !!sessionStorage.getItem("s2e_chat_teaser"); } catch { /* ignore */ }
    if (seen) return;
    const t = setTimeout(() => !openRef.current && setTeaser(true), 6000);
    return () => clearTimeout(t);
  }, []);

  /* Poll for agent replies while a human is involved (AI replies come back from send). */
  useEffect(() => {
    if (!convId || mode === "ai") return;
    const tick = async () => {
      if (document.hidden) return;
      try {
        apply(await api.poll(convId, cursor.current), true);
      } catch { /* try again next tick */ }
    };
    const id = setInterval(tick, open ? 3000 : 8000);
    return () => clearInterval(id);
  }, [api, apply, convId, mode, open]);

  /* Keep the newest message in view. */
  useEffect(() => {
    const el = listRef.current;
    if (open && el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs, typing, suggest, open]);

  /* Escape closes the chat. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const hideTeaser = () => {
    setTeaser(false);
    try { sessionStorage.setItem("s2e_chat_teaser", "1"); } catch { /* ignore */ }
  };

  const openChat = () => {
    setOpen(true);
    setUnread(0);
    hideTeaser();
    if (!convId) boot();
    setTimeout(() => inputRef.current?.focus(), 250);
  };

  const send = async (text = input) => {
    const t = text.trim();
    if (!t || !convId || typing) return;

    const tmp: Msg = { id: `tmp-${Date.now()}`, role: "user", text: t };
    setMsgs((p) => [...p, tmp]);
    setInput("");
    setSuggest(false);
    if (inputRef.current) inputRef.current.style.height = "auto";
    if (mode === "ai") setTyping(true);

    try {
      const s = await api.send(convId, t);
      setMsgs((p) => p.filter((m) => m.id !== tmp.id));
      apply(s);
    } catch {
      setMsgs((p) => [
        ...p.filter((m) => m.id !== tmp.id),
        { id: `err-${Date.now()}`, role: "system", text: "Message not sent. Please try again." },
      ]);
      setInput(t);
    } finally {
      setTyping(false);
    }
  };

  const talkToHuman = async () => {
    if (!convId || mode !== "ai") return;
    setSuggest(false);
    try {
      apply(await api.handoff(convId));
    } catch {
      setMsgs((p) => [...p, { id: `err-${Date.now()}`, role: "system", text: "Couldn't reach support. Please try again." }]);
    }
  };

  const human = mode === "human";
  const title = human ? agent || "Support agent" : assistantName;
  const subtitle =
    mode === "waiting" ? "Connecting you to an agent…" : human ? "Support team · Online" : "Replies instantly";
  const firstName = user?.name?.split(" ")[0];

  const ui = (
    <>
      {/* LAUNCHER (glass) */}
      {!open && (
        <div className="fixed bottom-24 right-4 z-[9990] flex flex-col items-end gap-2 min-[836px]:bottom-6 min-[836px]:right-6">
          {teaser && (
            <div className="relative w-[min(230px,calc(100vw-2rem))] rounded-2xl rounded-br-md border border-white/60 bg-white/65 px-4 py-3 text-xs shadow-[0_8px_32px_rgba(31,38,135,0.18)] ring-1 ring-black/5 backdrop-blur-xl backdrop-saturate-150 dark:border-white/15 dark:bg-black/45">
              <button
                type="button"
                aria-label="Dismiss"
                onClick={hideTeaser}
                className="absolute -left-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-white/60 bg-white/80 text-foreground/60 shadow-sm backdrop-blur-md"
              >
                <X size={12} />
              </button>
              <p className="font-semibold text-foreground">{firstName ? `Hi ${firstName}! 👋` : "Need help? 👋"}</p>
              <p className="mt-0.5 text-foreground/65">Ask us anything about your order or our products.</p>
            </div>
          )}

          <button
            type="button"
            aria-label="Open live chat"
            onClick={openChat}
            className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/60 bg-white/50 text-primary shadow-[0_8px_32px_rgba(31,38,135,0.22)] ring-1 ring-black/5 backdrop-blur-xl backdrop-saturate-150 transition hover:scale-105 hover:bg-white/70 active:scale-95 dark:border-white/15 dark:bg-black/40 dark:hover:bg-black/55"
          >
            <MessageCircle size={24} />
            <span className="absolute right-0 top-0 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white/80" />
            </span>
            {unread > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white/80">
                {unread}
              </span>
            )}
          </button>
        </div>
      )}

      {/* CHAT WINDOW */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Live chat"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-0 right-0 z-[10001] flex h-[100dvh] w-full flex-col overflow-hidden bg-background shadow-2xl sm:bottom-6 sm:right-6 sm:h-[600px] sm:max-h-[calc(100dvh-3rem)] sm:w-[380px] sm:rounded-3xl sm:border sm:border-border/60"
          >
            {/* header */}
            <header className="flex shrink-0 items-center gap-3 bg-gradient-to-r from-primary to-primary/85 px-4 py-3.5 text-primary-foreground">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                {human ? <Headset size={20} /> : <Bot size={20} />}
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-bold">{title}</h2>
                <p className="truncate text-[11px] opacity-85">{subtitle}</p>
              </div>
              <button
                type="button"
                aria-label="Close chat"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25"
              >
                <X size={18} />
              </button>
            </header>

            {/* status strip */}
            {mode !== "ai" && (
              <div
                className={`flex shrink-0 items-center gap-2 px-4 py-2 text-[11px] font-medium ${
                  human ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${human ? "bg-emerald-500" : "animate-pulse bg-amber-500"}`} />
                {human ? `You're chatting with ${agent || "a support agent"}` : "Waiting for an agent. You can keep typing."}
              </div>
            )}

            {/* messages */}
            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-primary/[0.04] px-4 py-4">
              {failed && (
                <div className="rounded-2xl border bg-card p-4 text-center text-sm">
                  <p className="font-semibold">Couldn't connect to chat</p>
                  <button type="button" onClick={boot} className="mt-2 text-xs font-semibold text-primary">
                    Try again
                  </button>
                </div>
              )}

              {msgs.map((m) =>
                m.role === "system" ? (
                  <p key={m.id} className="mx-auto w-fit rounded-full bg-secondary px-3 py-1 text-center text-[11px] text-muted-foreground">
                    {m.text}
                  </p>
                ) : m.role === "user" ? (
                  <div key={m.id} className="flex justify-end">
                    <p className="max-w-[80%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm text-primary-foreground shadow-sm">
                      {m.text}
                    </p>
                  </div>
                ) : (
                  <div key={m.id} className="flex items-end gap-2">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                        m.role === "agent" ? "bg-emerald-100 text-emerald-700" : "bg-primary/15 text-primary"
                      }`}
                    >
                      {m.role === "agent" ? <Headset size={14} /> : <Bot size={14} />}
                    </div>
                    <div className="max-w-[80%]">
                      {m.role === "agent" && m.name && (
                        <p className="mb-0.5 ml-1 text-[10px] font-semibold text-muted-foreground">{m.name}</p>
                      )}
                      <p className="whitespace-pre-wrap break-words rounded-2xl rounded-bl-md border border-border/60 bg-card px-3.5 py-2.5 text-sm shadow-sm">
                        {m.text}
                      </p>
                    </div>
                  </div>
                )
              )}

              {typing && (
                <div className="flex items-end gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Bot size={14} />
                  </div>
                  <TypingDots />
                </div>
              )}

              {/* AI suggests a person */}
              {suggest && mode === "ai" && (
                <button
                  type="button"
                  onClick={talkToHuman}
                  className="ml-9 flex items-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/15"
                >
                  <Headset size={16} /> Talk to a human
                </button>
              )}

              {/* quick replies on a fresh chat */}
              {mode === "ai" && msgs.length === 1 && !typing && (
                <div className="ml-9 flex flex-wrap gap-2">
                  {QUICK.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => send(q)}
                      className="rounded-full border border-primary/30 bg-background px-3 py-1.5 text-xs font-medium text-primary transition hover:bg-primary/10"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* composer */}
            <div className="shrink-0 border-t border-border/60 bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
                }}
                className="flex items-end gap-2"
              >
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  disabled={!convId}
                  maxLength={1000}
                  placeholder="Type your message…"
                  aria-label="Message"
                  onChange={(e) => {
                    setInput(e.target.value);
                    e.target.style.height = "auto";
                    e.target.style.height = `${Math.min(e.target.scrollHeight, 96)}px`;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  className="max-h-24 min-h-11 flex-1 resize-none rounded-2xl border border-primary/40 bg-background px-4 py-2.5 text-base outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60 sm:text-sm"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={!input.trim() || !convId || typing}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition hover:opacity-90 active:scale-95 disabled:opacity-40"
                >
                  <Send size={18} />
                </button>
              </form>

              <p className="mt-2 flex items-center justify-center gap-1 text-center text-[10px] text-muted-foreground">
                {mode === "ai" ? (
                  <>
                    AI can make mistakes.
                    <button type="button" onClick={talkToHuman} className="font-semibold text-primary hover:underline">
                      Talk to a human
                    </button>
                  </>
                ) : (
                  "Replies from our support team"
                )}
              </p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );

  return createPortal(ui, document.body);
};

export default LiveChat;