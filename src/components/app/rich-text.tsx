import type { ReactElement, ReactNode } from "react";

function inline(text: string): Array<ReactNode> {
  return text.split(/(\*\*[^*]+\*\*)/gu).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}

/** Renders the small markdown subset the generators produce: headings, bullets, numbers, bold.
 *
 * @param props - Component props.
 * @param props.text - Text to render.
 * @returns The rendered text.
 */
export function RichText({ text }: { text: string }): ReactElement {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) => {
        if (line.trim().length === 0) {
          return <div key={i} className="h-1" />;
        }
        if (line.startsWith("### ")) {
          return (
            <p key={i} className="pt-2 font-semibold text-foreground">
              {inline(line.slice(4))}
            </p>
          );
        }
        const bullet = /^-\s+(.*)$/u.exec(line)?.[1];
        if (bullet !== undefined) {
          return (
            <div key={i} className="flex gap-2">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent-brand" />
              <span>{inline(bullet)}</span>
            </div>
          );
        }
        const numbered = /^(\d+)\.\s+(.*)$/u.exec(line);
        if (numbered !== null) {
          return (
            <div key={i} className="flex gap-2">
              <span className="w-5 shrink-0 font-semibold text-primary">{numbered[1]}.</span>
              <span>{inline(numbered[2] ?? "")}</span>
            </div>
          );
        }
        return <p key={i}>{inline(line)}</p>;
      })}
    </div>
  );
}
