import { describe, expect, it } from "vitest";
import { detectIntent } from "@/lib/ai/chat";
import { summarizeMeeting } from "@/lib/ai/meeting";
import { generateResearch } from "@/lib/ai/research";

describe("demo generators", () => {
  it("assigns action item owners and deadlines from meeting notes", () => {
    const sections = summarizeMeeting(
      "Sarah: We agreed to delay the launch.\nDaniel: I will prepare the release notes by Thursday.",
      "detailed",
    );
    const actions = sections.find((s) => s.id === "actions")?.content ?? "";
    expect(actions).toContain("**Daniel**");
    expect(actions).toContain("Thursday");
    expect(sections.find((s) => s.id === "decisions")?.content).toContain("agreed to delay");
  });

  it("flags URLs as not retrieved", () => {
    const result = generateResearch("https://example.com/blog/remote-work-trends", "concise");
    expect(result.mode).toBe("url");
    expect(result.notice).toContain("not retrieved");
    expect(result.title).toBe("Remote work trends");
  });

  it("routes email requests to writing help", () => {
    expect(detectIntent("Draft an email to my manager about leave")).toBe("writing");
  });
});
