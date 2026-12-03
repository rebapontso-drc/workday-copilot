import { Check, Copy, Pencil, Save, X } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { OutputSection } from "@/lib/store";
import { copyText, sectionsToText } from "./copy";
import { DemoBadge } from "./disclaimer";
import { RichText } from "./rich-text";

interface EditableOutputProps {
  title: string;
  sections: Array<OutputSection>;
  saved: boolean;
  onChange: (title: string, sections: Array<OutputSection>) => void;
  onSave: () => void;
}

export function EditableOutput({
  title,
  sections,
  saved,
  onChange,
  onSave,
}: EditableOutputProps): ReactElement {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(title);
  const [draft, setDraft] = useState(sections);

  const startEdit = (): void => {
    setDraftTitle(title);
    setDraft(sections);
    setEditing(true);
  };
  const applyEdit = (): void => {
    onChange(draftTitle.trim().length > 0 ? draftTitle.trim() : title, draft);
    setEditing(false);
  };

  return (
    <div className="rounded-2xl border bg-card shadow-card">
      <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          {editing ? (
            <Input
              aria-label="Title"
              value={draftTitle}
              onChange={(e) => {
                setDraftTitle(e.target.value);
              }}
            />
          ) : (
            <h2 className="truncate text-lg font-semibold">{title}</h2>
          )}
          <DemoBadge />
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {editing ? (
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditing(false);
                }}
              >
                <X /> Cancel
              </Button>
              <Button size="sm" onClick={applyEdit}>
                <Check /> Done editing
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" variant="outline" onClick={startEdit}>
                <Pencil /> Edit
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  void copyText(sectionsToText(title, sections));
                }}
              >
                <Copy /> Copy
              </Button>
              <Button size="sm" onClick={onSave} disabled={saved}>
                <Save /> {saved ? "Saved" : "Save"}
              </Button>
            </>
          )}
        </div>
      </div>
      <div className="divide-y">
        {(editing ? draft : sections).map((section, index) => (
          <section key={section.id} className="px-5 py-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">
              {section.title}
            </h3>
            {editing ? (
              <Textarea
                aria-label={section.title}
                className="min-h-28 font-mono text-sm"
                value={section.content}
                onChange={(e) => {
                  const value = e.target.value;
                  setDraft((prev) =>
                    prev.map((s, i) => (i === index ? { ...s, content: value } : s)),
                  );
                }}
              />
            ) : (
              <RichText text={section.content} />
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
