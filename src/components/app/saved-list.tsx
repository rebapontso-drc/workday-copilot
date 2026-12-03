import { formatDistanceToNow } from "date-fns";
import { Trash2 } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { deleteOutput } from "@/lib/store";
import type { SavedOutput } from "@/lib/store";
import { toast } from "sonner";
import { EmptyState } from "./page-header";

interface SavedListProps {
  items: Array<SavedOutput>;
  activeId: string | null;
  onOpen: (item: SavedOutput) => void;
  onDeleted: (id: string) => void;
  emptyIcon: ReactNode;
  emptyText: string;
}

export function SavedList({
  items,
  activeId,
  onOpen,
  onDeleted,
  emptyIcon,
  emptyText,
}: SavedListProps): ReactElement {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-card">
      <h2 className="mb-3 text-sm font-semibold">Saved ({items.length})</h2>
      {items.length === 0 ? (
        <EmptyState icon={emptyIcon} title="Nothing saved yet" text={emptyText} />
      ) : (
        <ul className="space-y-1">
          {items.map((item) => (
            <li
              key={item.id}
              className={`group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg px-2 py-1.5 ${item.id === activeId ? "bg-primary/10" : "hover:bg-muted"}`}
            >
              <button
                type="button"
                className="min-w-0 text-left"
                onClick={() => {
                  onOpen(item);
                }}
              >
                <p className="truncate text-sm font-medium">{item.title}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(item.updatedAt, { addSuffix: true })}
                </p>
              </button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Delete ${item.title}`}
                className="size-8 text-muted-foreground hover:text-destructive"
                onClick={() => {
                  deleteOutput(item.id);
                  onDeleted(item.id);
                  toast.success("Deleted");
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
