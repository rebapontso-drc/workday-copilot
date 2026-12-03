import type { ChatMessage, DetailLevel } from "@/lib/store";
import { capitalize, truncate } from "./text";

export interface ChatContext {
  displayName: string;
  jobRole: string;
  detail: DetailLevel;
}

type Intent =
  "greeting" | "refine" | "writing" | "brainstorm" | "planning" | "problem" | "explain" | "general";

const INTENTS: Array<[Intent, RegExp]> = [
  ["greeting", /^(hi|hello|hey|good (morning|afternoon|evening))\b[!. ]*$/iu],
  [
    "refine",
    /^(make it|shorter|longer|more (formal|casual|friendly)|less formal|rewrite|try again|another version)\b/iu,
  ],
  [
    "writing",
    /\b(email|e-mail|write|draft|message|letter|reply|respond|announcement|linkedin|post|memo|cover letter|slack)\b/iu,
  ],
  ["brainstorm", /\b(ideas?|brainstorm|suggest\w*|ways to|names for|themes?|creative)\b/iu],
  [
    "planning",
    /\b(plan|schedule|roadmap|timeline|prioriti[sz]e|agenda|organi[sz]e|week|checklist|steps to)\b/iu,
  ],
  [
    "problem",
    /\b(problem|issue|struggl\w*|conflict|fix|deal with|overwhelm\w*|stuck|difficult|behind|late|disagree\w*|handle)\b/iu,
  ],
  [
    "explain",
    /\b(explain|what is|what are|what's|difference between|how does|define|meaning of)\b/iu,
  ],
];

export function detectIntent(message: string): Intent {
  for (const [intent, pattern] of INTENTS) {
    if (pattern.test(message.trim())) {
      return intent;
    }
  }
  return "general";
}

const LEADING =
  /^(please\s+)?(can|could|would) you\s+|^(please\s+)?(help me( to)?|i need( you)? to|i want to|i'd like to|give me|write|draft|create|make|suggest|brainstorm|plan|explain)\s+/iu;

export function extractTopic(message: string): string {
  let text = message.trim().replace(/[?.!]+$/u, "");
  for (let i = 0; i < 3; i += 1) {
    text = text.replace(LEADING, "");
  }
  const about = /\b(?:about|regarding|on|for|around)\s+(.+)$/iu.exec(text)?.[1];
  const topic = about ?? text;
  return truncate(topic.replace(/^(a|an|the|some)\s+/iu, ""), 90);
}

function recipientOf(message: string): string {
  const match =
    /\bto (my |the |our )?(manager|boss|team|client|customer|colleague|ceo|hr|stakeholders?|candidate|vendor|supplier)\b/iu.exec(
      message,
    );
  const who = match?.[2];
  return who === undefined
    ? "there"
    : who.toLowerCase() === "team"
      ? "team"
      : capitalize(who.toLowerCase());
}

function writingResponse(message: string, ctx: ChatContext): string {
  const topic = extractTopic(message);
  const recipient = recipientOf(message);
  const formal = !/\b(casual|friendly|informal|slack)\b/iu.test(message);
  const greeting =
    recipient === "there"
      ? formal
        ? "Hello,"
        : "Hi there,"
      : `${formal ? "Dear" : "Hi"} ${recipient},`;
  const name = ctx.displayName.trim().length > 0 ? ctx.displayName.trim() : "[Your name]";
  const signoff = `${formal ? "Kind regards" : "Thanks"},\n${name}${ctx.jobRole.trim().length > 0 ? `\n${ctx.jobRole.trim()}` : ""}`;
  return [
    `Here's a ${formal ? "professional" : "friendly"} draft about **${topic}**:`,
    "",
    `**Subject:** ${capitalize(topic)}`,
    "",
    greeting,
    "",
    `I'm reaching out regarding ${topic}. I'd like to share where things stand and agree on the next steps.`,
    "",
    ctx.detail === "detailed"
      ? `To keep things moving, could you let me know your thoughts by [date]? I'm happy to set up a short call if it's easier to discuss ${topic} live.`
      : "Could you let me know your thoughts by [date]?",
    "",
    signoff,
    "",
    "**Tips:** replace the [bracketed] placeholders, add one specific detail or figure, and keep the ask in a single clear sentence. Reply “make it shorter” or “more casual” to adjust.",
  ].join("\n");
}

function brainstormResponse(message: string, ctx: ChatContext): string {
  const topic = extractTopic(message);
  const ideas = [
    `**Quick win:** a one-week experiment on ${topic} with a single success metric`,
    `**Ask the users:** a 5-question survey to find the biggest pain point around ${topic}`,
    `**Borrow an idea:** look at how another team or industry handles ${topic}`,
    `**Automate:** list the repetitive steps in ${topic} and remove or template one`,
    `**Remove friction:** what would make ${topic} take half the time?`,
    `**Collaborate:** a 30-minute cross-team session dedicated to ${topic}`,
    `**Visible progress:** a simple dashboard or weekly update on ${topic}`,
    `**Reverse it:** list ways to make ${topic} fail, then design against them`,
  ];
  const count = ctx.detail === "detailed" ? 8 : 5;
  return [
    `Here are ${count} ideas for **${topic}**:`,
    "",
    ...ideas.slice(0, count).map((idea, i) => `${i + 1}. ${idea}`),
    "",
    "**Next step:** pick the two ideas with the best impact-to-effort ratio and test one this week.",
  ].join("\n");
}

function planningResponse(message: string, ctx: ChatContext): string {
  const topic = extractTopic(message);
  const lines = [
    `Here's a structured plan for **${topic}**:`,
    "",
    "### 1. Clarify the goal",
    `- Write one sentence describing what “done” looks like for ${topic}.`,
    "- Set a deadline and one measurable success criterion.",
    "",
    "### 2. Break it down",
    "- List every task, then group them into 3–5 milestones.",
    "- Mark dependencies — what must finish before something else can start?",
    "",
    "### 3. Prioritise",
    "- **Urgent and important:** do first",
    "- **Important, not urgent:** schedule a time block",
    "- **Urgent, not important:** delegate",
    "- **Neither:** drop or park",
    "",
    "### 4. Schedule and review",
    "- Put the first milestone in your calendar this week.",
    "- Book a 15-minute weekly review to adjust the plan.",
  ];
  if (ctx.detail === "detailed") {
    lines.push(
      "",
      "### 5. Communicate",
      `- Share the plan for ${topic} with stakeholders and agree owners for each milestone.`,
    );
  }
  return lines.join("\n");
}

function problemResponse(message: string): string {
  const topic = extractTopic(message);
  return [
    `Let's work through **${topic}** step by step:`,
    "",
    "### 1. Define the problem",
    "- What exactly is happening, since when, and who is affected?",
    "- What would a good outcome look like?",
    "",
    "### 2. Find the root cause",
    "- Ask “why?” up to five times to get past the symptoms.",
    "- Separate what you know from what you're assuming.",
    "",
    "### 3. Options",
    "- **Address it directly:** a focused conversation or fix with the people involved",
    "- **Adjust the process:** change the step, tool or handover causing it",
    "- **Escalate:** involve your manager if it's outside your control",
    "",
    "### 4. Next action",
    "- Choose one option and do the first small step within 24 hours.",
    "",
    "Tell me more about the situation (who's involved, deadline, constraints) and I'll tailor this further.",
  ].join("\n");
}

function explainResponse(message: string): string {
  const topic = extractTopic(message);
  return [
    `Here's a way to break down **${topic}**:`,
    "",
    `- **What it is:** a one-sentence definition of ${topic} in plain language`,
    "- **Why it matters:** the problem it solves or the value it brings at work",
    "- **How it works:** the 2–3 main components or steps",
    "- **Example:** a concrete case from your team or industry",
    "",
    `Demo mode doesn't have a knowledge base, so it can't give a factual definition of ${topic}. Check a trusted source and fill in each point above.`,
  ].join("\n");
}

function refineResponse(message: string, history: Array<ChatMessage>): string {
  const last = history.toReversed().find((m) => m.role === "assistant");
  if (last === undefined) {
    return "There's no previous response to adjust yet. Ask me something first, for example “Draft an email to my manager about a deadline extension”.";
  }
  const lower = message.toLowerCase();
  const body = last.content.split("\n");
  if (lower.includes("short")) {
    const condensed = body
      .filter((l) => l.trim().length > 0 && !l.startsWith("**Tips") && !l.startsWith("**Next"))
      .slice(0, 8);
    return ["Here's a shorter version:", "", ...condensed].join("\n");
  }
  if (lower.includes("casual") || lower.includes("friendly") || lower.includes("less formal")) {
    return [
      "Here's a more casual version:",
      "",
      ...body.map((l) =>
        l
          .replace(/^Dear /u, "Hi ")
          .replace("Kind regards", "Thanks")
          .replace("I'm reaching out regarding", "Quick note about"),
      ),
    ].join("\n");
  }
  if (lower.includes("formal")) {
    return [
      "Here's a more formal version:",
      "",
      ...body.map((l) =>
        l
          .replace(/^Hi /u, "Dear ")
          .replace(/^Thanks,$/u, "Kind regards,")
          .replace("Quick note about", "I am writing regarding"),
      ),
    ].join("\n");
  }
  return ["Here's another version:", "", ...body.slice(1)].join("\n");
}

export function generateChatReply(
  message: string,
  history: Array<ChatMessage>,
  ctx: ChatContext,
): string {
  const intent = detectIntent(message);
  const name = ctx.displayName.trim();
  switch (intent) {
    case "greeting":
      return `Hello${name.length > 0 ? ` ${name}` : ""}! I can help you draft emails, brainstorm ideas, plan your work or think through a workplace problem. What are you working on?`;
    case "refine":
      return refineResponse(message, history);
    case "writing":
      return writingResponse(message, ctx);
    case "brainstorm":
      return brainstormResponse(message, ctx);
    case "planning":
      return planningResponse(message, ctx);
    case "problem":
      return problemResponse(message);
    case "explain":
      return explainResponse(message);
    case "general":
      break;
  }
  {
    const topic = extractTopic(message);
    return [
      `Here's how I'd approach **${topic}**:`,
      "",
      "- **Goal:** what outcome do you need, and by when?",
      "- **Constraints:** budget, people, tools or approvals involved",
      "- **Options:** list 2–3 approaches and their trade-offs",
      "- **Decision:** pick one and define the first concrete step",
      "",
      "I can turn this into an email draft, a plan, or a list of ideas — just ask, e.g. “make a plan for this”.",
    ].join("\n");
  }
}

export function conversationTitle(message: string): string {
  return capitalize(truncate(message.trim().replaceAll(/\s+/gu, " "), 48));
}
