import { toast } from "sonner";
import type { OutputSection } from "@/lib/store";

export function sectionsToText(title: string, sections: Array<OutputSection>): string {
  return [
    title,
    "",
    ...sections.flatMap((s) => [s.title.toUpperCase(), s.content.replaceAll("**", ""), ""]),
  ]
    .join("\n")
    .trim();
}

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  } catch {
    toast.error("Couldn't copy. Your browser blocked clipboard access.");
  }
}
