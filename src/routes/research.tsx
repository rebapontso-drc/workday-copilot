import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ToolWorkspace } from "@/components/app/tool-workspace";
import { aiProvider } from "@/lib/ai/provider";
import { validateResearchInput } from "@/lib/ai/research";
import { settingsStore } from "@/lib/store";

const TITLE = "Research Assistant — AI Workplace Productivity Assistant";
const DESC =
  "Structure research on a topic or pasted article into findings, insights and recommendations.";

export const Route = createFileRoute("/research")({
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
  component: ResearchPage,
});

const EXAMPLE = `Hybrid work has become the default for many knowledge workers. A 2024 survey found that 68% of employees prefer two to three office days per week. Companies report productivity gains from fewer commutes and more focused work time. However, managers cite challenges with onboarding new hires and maintaining team culture. Office costs remain a concern, as many buildings are underused on Mondays and Fridays. There is an opportunity to redesign offices for collaboration rather than individual desk work. Clear team agreements on core hours improve coordination and reduce meeting overload.`;

function ResearchPage() {
  const settings = settingsStore.useValue();
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        icon={<Search className="size-5" />}
        title="AI Research Assistant"
        description="Enter a topic, paste an article or add a URL to get a structured research brief."
      />
      <ToolWorkspace
        kind="research"
        inputLabel="Topic, article text or URL"
        placeholder={
          "e.g. “Benefits of a four-day work week”\nor paste an article’s text\nor https://example.com/article"
        }
        hint="Pasted text is analysed directly. URLs can't be fetched in this demo — you'll see a clear notice."
        example={EXAMPLE}
        generateLabel="Generate research"
        loadingLabel="Building your research brief…"
        icon={<Search className="size-5" />}
        emptyTitle="Your research brief will appear here"
        emptyText="Try a topic like “remote team onboarding” or paste an article for analysis."
        validate={validateResearchInput}
        generate={(input) => aiProvider.research(input, settings)}
      />
    </div>
  );
}
