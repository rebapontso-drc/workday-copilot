import type { DetailLevel, OutputSection } from "@/lib/store";
import {
  bullets,
  capitalize,
  findDeadline,
  listNames,
  pickKeySentences,
  splitSpeakerLines,
  topKeywords,
  truncate,
} from "./text";

const DECISION =
  /\b(decided|decision|agreed|agree to|approved|confirmed|signed off|we(?:'ll| will) go with|settled on|final(?:ised|ized)?)\b/iu;
const ACTION =
  /\b(will|action item|todo|to-do|needs? to|has to|should|assign(?:ed)?|responsible|follow(?:s)? up|take care of|owns?|going to|send|prepare|draft|schedule|review|update)\b/iu;
const NAME_SUBJECT =
  /^(?:and |so |ok,? )?([A-Z][a-z]+)(?:\s+[A-Z][a-z]+)?\s+(?:will|to|needs|should|has|is going|can|owns|takes)\b/u;
const ASSIGNED = /\b(?:assign(?:ed)? to|owner(?: is)?:?|@)\s*([A-Z][a-z]+)/u;
const SELF = /^(?:i|i'll|i will|i can|let me)\b/iu;

export const MEETING_MIN_CHARS = 80;

export function validateMeetingInput(input: string): string | null {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return "Paste your meeting transcript or notes to generate a summary.";
  }
  if (trimmed.length < MEETING_MIN_CHARS) {
    return `Add a bit more detail — at least ${MEETING_MIN_CHARS} characters (currently ${trimmed.length}).`;
  }
  return null;
}

function findOwner(text: string, speaker: string | null): string {
  const assigned = ASSIGNED.exec(text)?.[1];
  if (assigned !== undefined) {
    return assigned;
  }
  const subject = NAME_SUBJECT.exec(text)?.[1];
  if (subject !== undefined && subject !== "We" && subject !== "The" && subject !== "This") {
    return subject;
  }
  if (SELF.test(text) && speaker !== null) {
    return speaker;
  }
  if (/^we\b/iu.test(text)) {
    return "Team";
  }
  return speaker ?? "Unassigned";
}

export function summarizeMeeting(input: string, detail: DetailLevel): Array<OutputSection> {
  const lines = splitSpeakerLines(input);
  const speakers = [...new Set(lines.map((l) => l.speaker).filter((s): s is string => s !== null))];
  const keywords = topKeywords(input, 12);
  const limit = detail === "detailed" ? 8 : 5;

  const decisions = lines.filter((l) => DECISION.test(l.text));
  const actions = lines.filter(
    (l) => !DECISION.test(l.text) && ACTION.test(l.text) && !l.text.endsWith("?"),
  );
  const questions = lines.filter((l) => l.text.endsWith("?"));
  const used = new Set([...decisions, ...actions].map((l) => l.text));
  const discussionPool = lines.map((l) => l.text).filter((t) => !used.has(t));
  const keyPoints = pickKeySentences(
    discussionPool.length >= 3 ? discussionPool : lines.map((l) => l.text),
    keywords,
    limit,
  );

  const actionItems = actions.slice(0, limit + 2).map((l) => ({
    task: truncate(capitalize(l.text.replace(/^(and|so|ok,?)\s+/iu, "")), 160),
    owner: findOwner(l.text, l.speaker),
    deadline: findDeadline(l.text),
  }));

  const topics = keywords.slice(0, 4);
  const participantText =
    speakers.length > 0
      ? `${speakers.length} participant${speakers.length === 1 ? "" : "s"} (${listNames(speakers)})`
      : "participants who were not named in the notes";
  const summary = [
    `This meeting involved ${participantText} and focused on ${listNames(topics.length > 0 ? topics : ["general updates"])}.`,
    `${decisions.length} decision${decisions.length === 1 ? " was" : "s were"} recorded and ${actionItems.length} action item${actionItems.length === 1 ? " was" : "s were"} identified.`,
    keyPoints[0] === undefined ? "" : `Main thread: ${truncate(keyPoints[0], 180)}`,
  ]
    .filter((s) => s.length > 0)
    .join(" ");

  const withDeadlines = actionItems.filter((a) => a.deadline !== null);
  const followUps = [
    ...withDeadlines.map((a) => `${a.deadline ?? ""}: ${a.owner} — ${truncate(a.task, 100)}`),
    ...questions.slice(0, 3).map((q) => `Open question to resolve: ${truncate(q.text, 140)}`),
  ];
  if (actionItems.some((a) => a.owner === "Unassigned")) {
    followUps.push("Confirm owners for the unassigned action items.");
  }
  if (actionItems.length > withDeadlines.length) {
    followUps.push(
      `Agree deadlines for ${actionItems.length - withDeadlines.length} action item(s) with no date mentioned.`,
    );
  }
  if (followUps.length === 0) {
    followUps.push("No deadlines were mentioned. Schedule a short check-in to confirm next steps.");
  }

  return [
    { id: "summary", title: "Executive summary", content: summary },
    {
      id: "points",
      title: "Key discussion points",
      content:
        keyPoints.length > 0
          ? bullets(keyPoints.map((p) => truncate(p, 220)))
          : "- No distinct discussion points detected.",
    },
    {
      id: "decisions",
      title: "Decisions made",
      content:
        decisions.length > 0
          ? bullets(decisions.slice(0, limit).map((d) => truncate(d.text, 200)))
          : "- No explicit decisions were detected (look for words like “agreed” or “decided”).",
    },
    {
      id: "actions",
      title: "Action items",
      content:
        actionItems.length > 0
          ? bullets(
              actionItems.map(
                (a) =>
                  `**${a.owner}** — ${a.task}${a.deadline === null ? "" : ` (due ${a.deadline})`}`,
              ),
            )
          : "- No action items detected.",
    },
    { id: "followups", title: "Deadlines and follow-up tasks", content: bullets(followUps) },
  ];
}

export function meetingTitle(input: string): string {
  const topics = topKeywords(input, 3).map((w) => capitalize(w));
  return topics.length > 0 ? `${topics.join(", ")} meeting` : "Meeting summary";
}
