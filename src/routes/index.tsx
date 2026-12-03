import { createFileRoute, Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { ArrowRight, Clock, FileText, MessageSquare, Search, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Disclaimer } from "@/components/app/disclaimer";
import { EmptyState } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { conversationsStore, outputsStore, settingsStore } from "@/lib/store";

const TITLE = "Dashboard — AI Workplace Productivity Assistant";
const DESC = "Your productivity overview: meeting summaries, research briefs and workplace chats.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const TOOLS = [
  {
    to: "/meetings",
    title: "Meeting Summarizer",
    text: "Turn transcripts into decisions and action items.",
    icon: FileText,
  },
  {
    to: "/research",
    title: "Research Assistant",
    text: "Structure topics and articles into clear briefs.",
    icon: Search,
  },
  {
    to: "/chat",
    title: "AI Chat",
    text: "Draft emails, brainstorm and plan your work.",
    icon: MessageSquare,
  },
] as const;

function Stat({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: string;
  icon: ReactNode;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-card">
      <div className={`mb-3 flex size-9 items-center justify-center rounded-lg ${tone}`}>
        {icon}
      </div>
      <p className="font-display text-2xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function Dashboard() {
  const outputs = outputsStore.useValue();
  const conversations = conversationsStore.useValue();
  const settings = settingsStore.useValue();
  const meetings = outputs.filter((o) => o.kind === "meeting").length;
  const research = outputs.filter((o) => o.kind === "research").length;
  const replies = conversations.reduce(
    (n, c) => n + c.messages.filter((m) => m.role === "assistant").length,
    0,
  );
  const minutes = meetings * 15 + research * 20 + replies * 3;
  const name = settings.displayName.trim();

  const activity = [
    ...outputs.map((o) => ({
      id: o.id,
      title: o.title,
      at: o.updatedAt,
      kind: o.kind === "meeting" ? "Meeting summary saved" : "Research brief saved",
      to: o.kind === "meeting" ? "/meetings" : "/research",
      icon: o.kind === "meeting" ? FileText : Search,
    })),
    ...conversations.map((c) => ({
      id: c.id,
      title: c.title,
      at: c.updatedAt,
      kind: `Chat · ${c.messages.length} messages`,
      to: "/chat",
      icon: MessageSquare,
    })),
  ]
    .toSorted((a, b) => b.at - a.at)
    .slice(0, 6);
  const recentOutputs = outputs.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-primary-foreground shadow-card sm:p-8">
        <div className="relative max-w-2xl">
          <p className="flex items-center gap-2 text-sm font-medium opacity-90">
            <Sparkles className="size-4" /> Your workplace assistant
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {name.length > 0 ? `Welcome back, ${name}` : "Welcome to your productivity hub"}
          </h1>
          <p className="mt-2 opacity-90">
            Summarise meetings, research faster and get help with everyday work tasks — all in one
            place.
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Meeting summaries"
          value={String(meetings)}
          icon={<FileText className="size-4" />}
          tone="bg-primary/10 text-primary"
        />
        <Stat
          label="Research briefs"
          value={String(research)}
          icon={<Search className="size-4" />}
          tone="bg-accent-brand-soft text-accent-brand"
        />
        <Stat
          label="Conversations"
          value={String(conversations.length)}
          icon={<MessageSquare className="size-4" />}
          tone="bg-warning-soft text-warning-foreground"
        />
        <Stat
          label="Est. time saved"
          value={minutes >= 60 ? `${(minutes / 60).toFixed(1)} h` : `${minutes} min`}
          icon={<Clock className="size-4" />}
          tone="bg-success-soft text-success"
        />
      </section>

      <section>
        <h2 className="mb-4 font-display text-lg font-bold">Quick access</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {TOOLS.map((tool) => (
            <Link
              key={tool.to}
              to={tool.to}
              className="group rounded-2xl border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <tool.icon className="size-5" />
              </div>
              <p className="mt-4 font-semibold">{tool.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{tool.text}</p>
              <p className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                Open{" "}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="mb-4 font-semibold">Recent activity</h2>
          {activity.length === 0 ? (
            <EmptyState
              icon={<Clock className="size-5" />}
              title="No activity yet"
              text="Your saved summaries, research and chats will show up here."
            />
          ) : (
            <ul className="divide-y">
              {activity.map((a) => (
                <li key={a.id}>
                  <Link
                    to={a.to}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3"
                  >
                    <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <a.icon className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{a.title}</span>
                      <span className="block text-xs text-muted-foreground">{a.kind}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(a.at, { addSuffix: true })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="mb-4 font-semibold">Recently generated outputs</h2>
          {recentOutputs.length === 0 ? (
            <EmptyState
              icon={<Sparkles className="size-5" />}
              title="Create your first output"
              text="Summarise a meeting or build a research brief, then save it to see it here."
              action={
                <Button asChild className="mt-4" size="sm">
                  <Link to="/meetings">Summarize a meeting</Link>
                </Button>
              }
            />
          ) : (
            <ul className="space-y-3">
              {recentOutputs.map((o) => (
                <li key={o.id} className="rounded-xl border bg-background p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold">{o.title}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${o.kind === "meeting" ? "bg-primary/10 text-primary" : "bg-accent-brand-soft text-accent-brand"}`}
                    >
                      {o.kind === "meeting" ? "Meeting" : "Research"}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {(o.sections[0]?.content ?? "").replaceAll("**", "")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <Disclaimer />
    </div>
  );
}
