import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Bot, Headset, Inbox, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import axios from "@/api/axios";

type ChatItem = {
  id: string;
  mode: "waiting" | "human";
  customer: string;
  agent?: string | null;
  last_message?: string | null;
  updated_at: string;
};

type Msg = {
  id: number;
  role: "user" | "ai" | "agent" | "system";
  text: string;
  name?: string | null;
};

type OpenChat = {
  conversation: { id: string; mode: "ai" | "waiting" | "human"; customer: string; email?: string | null };
  messages: Msg[];
};

const SupportInbox = () => {
  const [list, setList] = useState<ChatItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [chat, setChat] = useState<OpenChat | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  /* Inbox: refresh every 5 seconds */
  const loadList = useCallback(async () => {
    try {
      const { data } = await axios.get("/support/chats");
      setList(data);
    } catch {
      /* try again on the next tick */
    }
  }, []);

  useEffect(() => {
    loadList();
    const id = setInterval(loadList, 5000);
    return () => clearInterval(id);
  }, [loadList]);

  /* Open chat: refresh every 3 seconds so customer replies appear */
  const loadChat = useCallback(async (id: string) => {
    try {
      const { data } = await axios.get(`/support/chats/${id}`);
      setChat(data);
    } catch {
      toast.error("Couldn't load this chat.");
    }
  }, []);

  useEffect(() => {
    if (!activeId) return;
    loadChat(activeId);
    const id = setInterval(() => loadChat(activeId), 3000);
    return () => clearInterval(id);
  }, [activeId, loadChat]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat?.messages.length]);

  const open = (id: string) => {
    setChat(null);
    setActiveId(id);
  };

  const reply = async () => {
    const message = text.trim();
    if (!message || !chat || sending) return;

    setSending(true);
    try {
      await axios.post(`/support/chats/${chat.conversation.id}/messages`, { message });
      setText("");
      await loadChat(chat.conversation.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Message not sent.");
    } finally {
      setSending(false);
    }
  };

  const returnToAi = async () => {
    if (!chat) return;

    try {
      await axios.post(`/support/chats/${chat.conversation.id}/return-to-ai`);
      toast.success("Chat returned to the AI assistant.");
      setActiveId(null);
      setChat(null);
      loadList();
    } catch {
      toast.error("Couldn't return the chat. Try again.");
    }
  };

  const waiting = list.filter((c) => c.mode === "waiting").length;
  const mode = chat?.conversation.mode;

  return (
    <div className="grid h-[calc(100dvh-4rem)] min-h-[480px] overflow-hidden rounded-2xl border border-border/60 bg-background shadow-sm md:grid-cols-[320px_1fr]">
      {/* INBOX */}
      <aside className={`flex min-h-0 flex-col border-r border-border/60 ${activeId ? "hidden md:flex" : "flex"}`}>
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Inbox className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold">Live chats</h2>
          </div>
          {waiting > 0 && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
              {waiting} waiting
            </span>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {list.length === 0 && (
            <p className="px-4 py-10 text-center text-xs text-muted-foreground">No customers need help right now.</p>
          )}

          {list.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => open(c.id)}
              className={`block w-full border-b border-border/40 px-4 py-3 text-left transition hover:bg-primary/5 ${
                activeId === c.id ? "bg-primary/10" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold">{c.customer}</span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    c.mode === "waiting" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {c.mode === "waiting" ? "Waiting" : c.agent || "Active"}
                </span>
              </div>
              <p className="mt-1 truncate text-xs text-muted-foreground">{c.last_message}</p>
            </button>
          ))}
        </div>
      </aside>

      {/* CONVERSATION */}
      <section className={`min-h-0 flex-col ${activeId ? "flex" : "hidden md:flex"}`}>
        {!activeId ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-muted-foreground">
            <Headset className="h-10 w-10 opacity-40" />
            <p className="text-sm">Select a chat to start helping a customer</p>
          </div>
        ) : !chat ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <header className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
              <button
                type="button"
                aria-label="Back to inbox"
                onClick={() => setActiveId(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-secondary md:hidden"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-bold">{chat.conversation.customer}</h2>
                <p className="truncate text-[11px] text-muted-foreground">
                  {chat.conversation.email || "Guest visitor"}
                </p>
              </div>

              <button
                type="button"
                onClick={returnToAi}
                disabled={mode !== "human"}
                className="rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white transition hover:opacity-90 disabled:opacity-40"
              >
                Return to AI
              </button>
            </header>

            {mode === "ai" && (
              <p className="bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-800">
                This chat is back with the AI assistant.
              </p>
            )}

            <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-primary/[0.04] p-4">
              {chat.messages.map((m) =>
                m.role === "system" ? (
                  <p
                    key={m.id}
                    className="mx-auto w-fit rounded-full bg-secondary px-3 py-1 text-[11px] text-muted-foreground"
                  >
                    {m.text}
                  </p>
                ) : (
                  <div key={m.id} className={`flex ${m.role === "user" ? "justify-start" : "justify-end"}`}>
                    <div className="max-w-[80%]">
                      <p
                        className={`mb-0.5 flex items-center gap-1 text-[10px] font-semibold text-muted-foreground ${
                          m.role === "user" ? "" : "justify-end"
                        }`}
                      >
                        {m.role === "ai" && <Bot className="h-3 w-3" />}
                        {m.role === "user" ? chat.conversation.customer : m.role === "ai" ? "AI assistant" : m.name || "You"}
                      </p>
                      <p
                        className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
                          m.role === "user"
                            ? "rounded-bl-md border border-border/60 bg-card"
                            : m.role === "agent"
                              ? "rounded-br-md bg-primary text-primary-foreground"
                              : "rounded-br-md bg-secondary text-foreground"
                        }`}
                      >
                        {m.text}
                      </p>
                    </div>
                  </div>
                )
              )}
              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                reply();
              }}
              className="flex items-end gap-2 border-t border-border/60 p-3"
            >
              <textarea
                rows={1}
                value={text}
                disabled={mode !== "human"}
                maxLength={2000}
                placeholder={mode === "human" ? "Type your reply…" : "This chat is no longer yours"}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    reply();
                  }
                }}
                className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-primary/40 bg-background px-4 py-2.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60 sm:text-sm"
              />
              <button
                type="submit"
                aria-label="Send reply"
                disabled={!text.trim() || sending || mode !== "human"}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-md disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
};

export default SupportInbox;