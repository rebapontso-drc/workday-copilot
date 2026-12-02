import { toast } from "sonner";
import type { OutputSection } from "@/lib/store";

export function sectionsToText(title: string, sections: OutputSection[]): string {
  return [title, "", ...sections.flatMap((s) => [s.title.toUpperCase(), s.content.replace(/\*\*/g, ""), ""])].join("\n").trim();
}

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  } catch {
    toast.error("Couldn't copy. Your browser blocked clipboard access.");
  }
}
