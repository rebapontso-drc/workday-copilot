import { createFileRoute } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { Bot, Copy, Loader2, MessageSquare, Plus, Send, Trash2, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { copyText } from "@/components/app/copy";
import { DemoBadge, Disclaimer } from "@/components/app/disclaimer";
import { EmptyState } from "@/components/app/page-header";
import { RichText } from "@/components/app/rich-text";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { conversationTitle } from "@/lib/ai/chat";
import { aiProvider } from "@/lib/ai/provider";
import { conversationsStore, newId, settingsStore } from "@/lib/store";
import type { ChatMessage } from "@/lib/store";

const TITLE = "AI Chat — AI Workplace Productivity Assistant";
const DESC = "Get help with workplace writing, brainstorming, planning and problem-solving.";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});

const SUGGESTIONS = [
  "Draft an email to my manager about a project deadline extension",
  "Brainstorm ideas for improving team morale",
  "Help me plan my week around a product launch",
  "How should I deal with a colleague who misses deadlines?",
];

function ChatPage() {
  const conversations = conversationsStore.useValue();
  const settings = settingsStore.useValue();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const active = conversations.find((c) => c.id === activeId) ?? null;
  const messages = active?.messages ?? [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, pending]);

  const send = async (raw: string): Promise<void> => {
    const content = raw.trim();
    if (content.length === 0) {
      setError("Type a message or pick a suggestion to start.");
      return;
    }
    if (content.length > 4000) {
      setError("Please keep messages under 4,000 characters.");
      return;
    }
    setError(null);
    setText("");
    const id = active?.id ?? newId();
    const userMsg: ChatMessage = { id: newId(), role: "user", content, createdAt: Date.now() };
    const history = [...messages, userMsg];
    conversationsStore.update((prev) => {
      const existing = prev.find((c) => c.id === id);
      const updated = {
        id,
        title: existing?.title ?? conversationTitle(content),
        messages: history,
        updatedAt: Date.now(),
      };
      return [updated, ...prev.filter((c) => c.id !== id)];
    });
    setActiveId(id);
    setPending(true);
    try {
      const reply = await aiProvider.chat(content, messages, settings);
      const botMsg: ChatMessage = {
        id: newId(),
        role: "assistant",
        content: reply,
        createdAt: Date.now(),
      };
      conversationsStore.update((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, messages: [...c.messages, botMsg], updatedAt: Date.now() } : c,
        ),
      );
    } catch {
      toast.error("The assistant couldn't respond. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="space-y-3">
        <Button
          className="w-full bg-gradient-brand"
          onClick={() => {
            setActiveId(null);
            setText("");
            setError(null);
          }}
        >
          <Plus /> New conversation
        </Button>
        <div className="rounded-2xl border bg-card p-3 shadow-card">
          <h2 className="mb-2 px-1 text-sm font-semibold">History</h2>
          {conversations.length === 0 ? (
            <p className="px-1 py-4 text-sm text-muted-foreground">
              Your conversations will be listed here.
            </p>
          ) : (
            <ul className="max-h-48 space-y-1 overflow-y-auto lg:max-h-[60vh]">
              {conversations.map((c) => (
                <li
                  key={c.id}
                  className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1 rounded-lg px-2 py-1.5 ${c.id === activeId ? "bg-primary/10" : "hover:bg-muted"}`}
                >
                  <button
                    type="button"
                    className="min-w-0 text-left"
                    onClick={() => {
                      setActiveId(c.id);
                    }}
                  >
                    <p className="truncate text-sm font-medium">{c.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(c.updatedAt, { addSuffix: true })}
                    </p>
                  </button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    aria-label={`Delete ${c.title}`}
                    onClick={() => {
                      conversationsStore.update((prev) => prev.filter((p) => p.id !== c.id));
                      if (c.id === activeId) {
                        setActiveId(null);
                      }
                      toast.success("Conversation deleted");
                    }}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      <section className="flex min-h-[70vh] flex-col rounded-2xl border bg-card shadow-card">
        <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-bold">
              {active?.title ?? "AI Workplace Chat"}
            </h1>
            <DemoBadge />
          </div>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="space-y-6">
              <EmptyState
                icon={<MessageSquare className="size-5" />}
                title="How can I help with your work today?"
                text="Ask for an email draft, ideas, a plan or help with a tricky situation. Try one of these:"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="rounded-xl border bg-background px-4 py-3 text-left text-sm transition-colors hover:border-primary/40 hover:bg-accent"
                    onClick={() => {
                      void send(s);
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-accent-brand-soft text-accent-brand"}`}
                >
                  {m.role === "user" ? <User className="size-4" /> : <Bot className="size-4" />}
                </div>
                <div
                  className={`min-w-0 max-w-[85%] rounded-2xl px-4 py-3 ${m.role === "user" ? "bg-primary text-primary-foreground" : "border bg-background"}`}
                >
                  {m.role === "user" ? (
                    <p className="whitespace-pre-wrap text-sm">{m.content}</p>
                  ) : (
                    <>
                      <RichText text={m.content} />
                      <Button
                        size="sm"
                        variant="ghost"
                        className="mt-2 h-7 px-2 text-xs text-muted-foreground"
                        onClick={() => {
                          void copyText(m.content.replaceAll("**", ""));
                        }}
                      >
                        <Copy className="size-3.5" /> Copy
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
          {pending && (
            <div
              className="flex items-center gap-2 text-sm text-muted-foreground"
              aria-live="polite"
            >
              <Loader2 className="size-4 animate-spin" /> Assistant is thinking…
            </div>
          )}
          <div ref={endRef} />
        </div>
        <div className="space-y-3 border-t p-4">
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send(text);
            }}
          >
            <Textarea
              aria-label="Message"
              value={text}
              placeholder="Ask about writing, planning, brainstorming or a workplace problem…"
              className="max-h-40 min-h-12 resize-none"
              onChange={(e) => {
                setText(e.target.value);
                if (error !== null) {
                  setError(null);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(text);
                }
              }}
            />
            <Button
              type="submit"
              size="icon"
              className="size-12 shrink-0"
              disabled={pending}
              aria-label="Send message"
            >
              <Send />
            </Button>
          </form>
          {error !== null && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {error}
            </p>
          )}
          <Disclaimer />
        </div>
      </section>
    </div>
  );
}
