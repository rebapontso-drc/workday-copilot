import { createFileRoute } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ToolWorkspace } from "@/components/app/tool-workspace";
import { aiProvider } from "@/lib/ai/provider";
import { validateMeetingInput } from "@/lib/ai/meeting";
import { settingsStore } from "@/lib/store";

const TITLE = "Meeting Summarizer — AI Workplace Productivity Assistant";
const DESC = "Turn meeting transcripts and notes into summaries, decisions and action items.";

export const Route = createFileRoute("/meetings")({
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
  component: MeetingsPage,
});

const EXAMPLE = `Sarah: Thanks everyone for joining the Q3 product launch sync.
Daniel: The mobile app beta has 1,200 testers and feedback on onboarding is mostly positive.
Priya: Support tickets about login errors went up 15% last week, which is a concern before launch.
Sarah: We agreed to delay the public launch by one week to fix the login issue.
Daniel: I will prepare the updated release notes by Thursday.
Priya: Marcus needs to review the support macros before next Monday.
Sarah: We decided to keep the pricing unchanged for the launch.
Daniel: Should we run a webinar for existing customers?
Sarah: I'll send the revised timeline to leadership by end of week.`;

function MeetingsPage() {
  const settings = settingsStore.useValue();
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        icon={<FileText className="size-5" />}
        title="Meeting Notes Summarizer"
        description="Paste a transcript or notes to get a summary, decisions and action items with owners."
      />
      <ToolWorkspace
        kind="meeting"
        inputLabel="Meeting transcript or notes"
        placeholder={
          "Paste your meeting transcript or notes here…\n\nTip: lines like “Name: what they said” help identify owners."
        }
        hint="Use “Name: text” lines so action items can be assigned. Remove confidential details first."
        example={EXAMPLE}
        generateLabel="Summarize meeting"
        loadingLabel="Analysing your notes…"
        icon={<FileText className="size-5" />}
        emptyTitle="Your summary will appear here"
        emptyText="Paste notes on the left, or use the example, then select Summarize meeting."
        validate={validateMeetingInput}
        generate={async (input) => {
          const result = await aiProvider.summarizeMeeting(input, settings);
          return { ...result, notice: null };
        }}
      />
    </div>
  );
}
