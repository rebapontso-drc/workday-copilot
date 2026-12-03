import type { DetailLevel, OutputSection } from "@/lib/store";
import {
  bullets,
  capitalize,
  listNames,
  pickKeySentences,
  splitSentences,
  topKeywords,
  truncate,
} from "./text";

export type ResearchMode = "url" | "article" | "topic";

export interface ResearchResult {
  mode: ResearchMode;
  title: string;
  notice: string | null;
  sections: Array<OutputSection>;
}

const URL_PATTERN = /^https?:\/\/[^\s]+$/iu;
const OPPORTUNITY =
  /\b(opportunit\w*|growth|grow|benefit\w*|improv\w*|advantage\w*|potential|increase\w*|gain\w*|efficien\w*|save\w*|innovat\w*)\b/iu;
const CHALLENGE =
  /\b(challenge\w*|risk\w*|however|concern\w*|cost\w*|barrier\w*|limit\w*|decline\w*|difficult\w*|threat\w*|problem\w*|lack\w*|shortage\w*)\b/iu;
const INSIGHT =
  /(\d+(?:\.\d+)?\s?%|\b\d{2,}\b|\b(because|shows?|indicates?|suggests?|found|reveals?|according|evidence|data|survey|study)\b)/iu;

export function detectMode(input: string): ResearchMode {
  const trimmed = input.trim();
  if (URL_PATTERN.test(trimmed)) {
    return "url";
  }
  return trimmed.length >= 250 && splitSentences(trimmed).length >= 3 ? "article" : "topic";
}

export function validateResearchInput(input: string): string | null {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return "Enter a research topic, paste an article or add a website URL.";
  }
  if (!URL_PATTERN.test(trimmed) && trimmed.length < 4) {
    return "Your topic is too short. Try a few descriptive words, e.g. “remote work productivity”.";
  }
  if (/https?:\/\//iu.test(trimmed) && !URL_PATTERN.test(trimmed) && trimmed.length < 250) {
    return "To use a URL, enter it on its own (starting with https://). To analyse text, paste the article content.";
  }
  return null;
}

function topicFromUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const slug = parsed.pathname.split("/").findLast((p) => p.length > 0);
    const words = (slug ?? "")
      .replace(/\.[a-z]+$/iu, "")
      .split(/[-_+]/u)
      .filter((w) => /^[a-z]+$/iu.test(w));
    return words.length > 0 ? words.join(" ") : parsed.hostname.replace(/^www\./u, "");
  } catch {
    return url;
  }
}

function frameworkSections(topic: string, detail: DetailLevel): Array<OutputSection> {
  const t = topic.trim().replace(/[.?!]+$/u, "");
  const extra = detail === "detailed";
  return [
    {
      id: "overview",
      title: "Overview and key findings",
      content: [
        `Research framework for **${t}**. Demo mode cannot look up live sources, so the points below are areas to investigate rather than verified findings.`,
        bullets([
          `Define the scope: which aspect of ${t} matters most to your team, and over what time frame?`,
          `Current state: gather recent data (last 12–24 months) on how ${t} is evolving.`,
          `Key players: identify the organisations, tools or experts most associated with ${t}.`,
          ...(extra
            ? [`Benchmarks: find 2–3 comparable teams or companies and how they approach ${t}.`]
            : []),
        ]),
      ].join("\n"),
    },
    {
      id: "insights",
      title: "Important insights",
      content: bullets([
        `Look for measurable outcomes linked to ${t} (cost, time saved, quality, satisfaction).`,
        `Separate evidence from opinion: prioritise studies, official reports and primary data.`,
        ...(extra
          ? [`Check whether results on ${t} differ by industry, team size or region.`]
          : []),
      ]),
    },
    {
      id: "opportunities",
      title: "Opportunities or challenges",
      content: [
        "**Opportunities to explore**",
        bullets([
          `Quick wins ${t} could deliver within one quarter`,
          `Ways ${t} could reduce manual or repetitive work`,
        ]),
        "**Challenges to assess**",
        bullets([
          `Adoption, skills and change-management effort required for ${t}`,
          `Budget, compliance and data-privacy considerations`,
        ]),
      ].join("\n"),
    },
    {
      id: "recommendations",
      title: "Practical recommendations",
      content: bullets([
        `Write one clear research question about ${t} before collecting sources.`,
        "Collect 5–8 credible sources and paste key passages here for a text-based analysis.",
        "Summarise findings in a one-page brief with a recommendation and owner.",
        ...(extra
          ? ["Agree a small pilot or experiment to validate the most promising idea."]
          : []),
      ]),
    },
    {
      id: "conclusion",
      title: "Conclusion",
      content: `${capitalize(t)} is worth investigating with a focused question and credible sources. Use this framework to structure your research, then verify every claim before sharing it.`,
    },
  ];
}

function short(s: string): string {
  return truncate(s, 220);
}

function articleSections(input: string, detail: DetailLevel): Array<OutputSection> {
  const sentences = splitSentences(input);
  const keywords = topKeywords(input, 12);
  const count = detail === "detailed" ? 6 : 4;
  const findings = pickKeySentences(sentences, keywords, count);
  const insights = sentences.filter((s) => INSIGHT.test(s)).slice(0, count);
  const opportunities = sentences.filter((s) => OPPORTUNITY.test(s)).slice(0, 4);
  const challenges = sentences.filter((s) => CHALLENGE.test(s)).slice(0, 4);
  const themes = keywords.slice(0, 4);

  const recommendations = [
    ...opportunities.slice(0, 2).map((s) => `Build on this opportunity: ${truncate(s, 140)}`),
    ...challenges.slice(0, 2).map((s) => `Plan a mitigation for: ${truncate(s, 140)}`),
    `Validate the claims about ${listNames(themes.slice(0, 2))} against a second independent source.`,
    "Share a short brief with stakeholders and agree one concrete next step.",
  ];

  return [
    {
      id: "overview",
      title: "Overview and key findings",
      content: [
        `The text (${sentences.length} sentences) mainly discusses ${listNames(themes)}.`,
        bullets(findings.map((t) => short(t))),
      ].join("\n"),
    },
    {
      id: "insights",
      title: "Important insights",
      content:
        insights.length > 0
          ? bullets(insights.map((t) => short(t)))
          : "- The text contains few figures or cited evidence. Treat its claims as opinions until verified.",
    },
    {
      id: "opportunities",
      title: "Opportunities or challenges",
      content: [
        "**Opportunities**",
        opportunities.length > 0
          ? bullets(opportunities.map((t) => short(t)))
          : "- None stated explicitly.",
        "**Challenges**",
        challenges.length > 0
          ? bullets(challenges.map((t) => short(t)))
          : "- None stated explicitly.",
      ].join("\n"),
    },
    {
      id: "recommendations",
      title: "Practical recommendations",
      content: bullets(recommendations),
    },
    {
      id: "conclusion",
      title: "Conclusion",
      content:
        `Overall, the material centres on ${listNames(themes.slice(0, 3))}, with ${opportunities.length} opportunity and ${challenges.length} challenge signal(s) identified. ${findings[0] === undefined ? "" : `Its central point: ${truncate(findings[0], 160)}`}`.trim(),
    },
  ];
}

export function generateResearch(input: string, detail: DetailLevel): ResearchResult {
  const trimmed = input.trim();
  const mode = detectMode(trimmed);
  if (mode === "url") {
    const topic = topicFromUrl(trimmed);
    return {
      mode,
      title: capitalize(topic),
      notice: `The content at ${trimmed} was not retrieved. This app runs entirely in your browser and cannot fetch webpages. The output below is a research framework based only on the topic implied by the URL (“${topic}”). Paste the article text for an analysis of its actual content.`,
      sections: frameworkSections(topic, detail),
    };
  }
  if (mode === "article") {
    const themes = topKeywords(trimmed, 3).map((w) => capitalize(w));
    return {
      mode,
      title: `${themes.join(", ")} analysis`,
      notice: null,
      sections: articleSections(trimmed, detail),
    };
  }
  return {
    mode,
    title: capitalize(truncate(trimmed, 60)),
    notice: null,
    sections: frameworkSections(trimmed, detail),
  };
}
