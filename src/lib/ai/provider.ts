import type { ChatMessage, OutputSection } from "@/lib/store";
import { generateChatReply } from "./chat";
import type { ChatContext } from "./chat";
import { meetingTitle, summarizeMeeting } from "./meeting";
import { generateResearch } from "./research";
import type { ResearchResult } from "./research";

/**
 * The app talks to AI only through this interface. Today it uses a client-side demo
 * implementation; a real API-backed provider can replace `aiProvider` later.
 */
export interface AiProvider {
  isDemo: boolean;
  summarizeMeeting: (
    input: string,
    ctx: ChatContext,
  ) => Promise<{ title: string; sections: Array<OutputSection> }>;
  research: (input: string, ctx: ChatContext) => Promise<ResearchResult>;
  chat: (message: string, history: Array<ChatMessage>, ctx: ChatContext) => Promise<string>;
}

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

export const demoProvider: AiProvider = {
  isDemo: true,
  summarizeMeeting: async (input, ctx) => {
    await wait(900);
    return { title: meetingTitle(input), sections: summarizeMeeting(input, ctx.detail) };
  },
  research: async (input, ctx) => {
    await wait(1100);
    return generateResearch(input, ctx.detail);
  },
  chat: async (message, history, ctx) => {
    await wait(700);
    return generateChatReply(message, history, ctx);
  },
};

export const aiProvider: AiProvider = demoProvider;
