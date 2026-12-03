import { Loader2, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { newId, useSavedOutputs, useUpsertOutput } from "@/lib/store";
import type { OutputSection, SavedOutput } from "@/lib/store";
import { Disclaimer } from "./disclaimer";
import { EditableOutput } from "./editable-output";
import { EmptyState } from "./page-header";
import { SavedList } from "./saved-list";

export interface GeneratedResult {
  title: string;
  notice: string | null;
  sections: Array<OutputSection>;
}

interface ToolWorkspaceProps {
  kind: SavedOutput["kind"];
  inputLabel: string;
  placeholder: string;
  hint: string;
  example: string;
  generateLabel: string;
  loadingLabel: string;
  icon: ReactNode;
  emptyTitle: string;
  emptyText: string;
  validate: (input: string) => string | null;
  generate: (input: string) => Promise<GeneratedResult>;
}

interface Current extends GeneratedResult {
  id: string;
  input: string;
  createdAt: number;
}

/** Shared input → generate → edit/copy/save layout for the Meeting and Research tools.
 *
 * @param props - Tool configuration.
 * @returns The workspace layout.
 */
export function ToolWorkspace(props: ToolWorkspaceProps): ReactElement {
  const saved = useSavedOutputs(props.kind);
  const upsert = useUpsertOutput();
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState<Current | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const run = async (): Promise<void> => {
    const problem = props.validate(input);
    setError(problem);
    if (problem !== null) {
      return;
    }
    setLoading(true);
    try {
      const result = await props.generate(input);
      setCurrent({ ...result, id: newId(), input, createdAt: Date.now() });
      setIsSaved(false);
    } catch {
      toast.error("Something went wrong while generating. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const save = (): void => {
    if (current === null) {
      return;
    }
    upsert({
      id: current.id,
      kind: props.kind,
      title: current.title,
      input: current.input,
      notice: current.notice,
      sections: current.sections,
      createdAt: current.createdAt,
      updatedAt: Date.now(),
    });
    setIsSaved(true);
    toast.success("Saved");
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="space-y-6">
        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label htmlFor="tool-input" className="text-sm font-semibold">
              {props.inputLabel}
            </label>
            <Button
              size="sm"
              variant="link"
              className="h-auto p-0"
              onClick={() => {
                setInput(props.example);
                setError(null);
              }}
            >
              Use example
            </Button>
          </div>
          <Textarea
            id="tool-input"
            value={input}
            placeholder={props.placeholder}
            aria-invalid={error !== null}
            className="min-h-64 resize-y text-sm"
            onChange={(e) => {
              setInput(e.target.value);
              if (error !== null) {
                setError(null);
              }
            }}
          />
          <p
            className={`mt-2 text-xs ${error === null ? "text-muted-foreground" : "font-medium text-destructive"}`}
            role={error === null ? undefined : "alert"}
          >
            {error ?? props.hint}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              onClick={() => {
                void run();
              }}
              disabled={loading}
              className="bg-gradient-brand"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {loading ? props.loadingLabel : props.generateLabel}
            </Button>
            <Button
              variant="ghost"
              disabled={loading || input.length === 0}
              onClick={() => {
                setInput("");
                setError(null);
              }}
            >
              <Trash2 /> Clear
            </Button>
          </div>
        </div>
        <SavedList
          items={saved}
          activeId={current?.id ?? null}
          emptyIcon={props.icon}
          emptyText="Results you save will appear here and stay in this browser."
          onOpen={(item) => {
            setCurrent({
              id: item.id,
              title: item.title,
              notice: item.notice,
              sections: item.sections,
              input: item.input,
              createdAt: item.createdAt,
            });
            setInput(item.input);
            setIsSaved(true);
          }}
          onDeleted={(id) => {
            if (current?.id === id) {
              setCurrent(null);
            }
          }}
        />
      </div>
      <div className="space-y-4">
        <Disclaimer />
        {loading ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border bg-card py-20 shadow-card"
            aria-live="polite"
          >
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">{props.loadingLabel}</p>
          </div>
        ) : current === null ? (
          <EmptyState icon={props.icon} title={props.emptyTitle} text={props.emptyText} />
        ) : (
          <>
            {current.notice !== null && (
              <div
                role="status"
                className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
              >
                <strong>URL content not retrieved.</strong> {current.notice}
              </div>
            )}
            <EditableOutput
              key={current.id}
              title={current.title}
              sections={current.sections}
              saved={isSaved}
              onSave={save}
              onChange={(title, sections) => {
                setCurrent({ ...current, title, sections });
                setIsSaved(false);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
