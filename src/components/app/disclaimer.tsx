import { ShieldAlert } from "lucide-react";
import type { ReactElement } from "react";

export const DISCLAIMER =
  "AI-generated content may contain inaccuracies. Always verify important information before making professional decisions. Do not submit confidential or sensitive workplace information.";

export function Disclaimer(): ReactElement {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-warning-foreground">
      <ShieldAlert className="mt-0.5 size-4 shrink-0" />
      <p>{DISCLAIMER}</p>
    </div>
  );
}

export function DemoBadge(): ReactElement {
  return (
    <span className="inline-flex items-center rounded-full bg-accent-brand-soft px-2.5 py-0.5 text-xs font-medium text-accent-brand">
      Demo response · generated in your browser
    </span>
  );
}
