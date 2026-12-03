import { useCallback, useSyncExternalStore } from "react";
import { z } from "zod";

/**
 * Small localStorage-backed stores. Each store validates what it reads with a zod schema,
 * so corrupted or outdated data falls back to defaults instead of crashing the app.
 */
export interface PersistentStore<T> {
  useValue: () => T;
  update: (updater: (previous: T) => T) => void;
  reset: () => void;
}

export function createPersistentStore<T>(
  key: string,
  schema: z.ZodType<T>,
  fallback: T,
): PersistentStore<T> {
  let lastRaw: string | null = null;
  let lastValue: T = fallback;
  const listeners = new Set<() => void>();

  const parse = (raw: string | null): T => {
    if (raw === null) {
      return fallback;
    }
    try {
      const result = schema.safeParse(JSON.parse(raw));
      return result.success ? result.data : fallback;
    } catch {
      return fallback;
    }
  };

  const read = (): T => {
    const raw = window.localStorage.getItem(key);
    if (raw !== lastRaw) {
      lastRaw = raw;
      lastValue = parse(raw);
    }
    return lastValue;
  };

  const notify = (): void => {
    listeners.forEach((listener) => {
      listener();
    });
  };

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);
    const onStorage = (event: StorageEvent): void => {
      if (event.key === key) {
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    useValue: () => useSyncExternalStore(subscribe, read, () => fallback),
    update: (updater) => {
      const next = updater(read());
      window.localStorage.setItem(key, JSON.stringify(next));
      notify();
    },
    reset: () => {
      window.localStorage.removeItem(key);
      notify();
    },
  };
}

export const sectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
});
export type OutputSection = z.infer<typeof sectionSchema>;

const savedOutputSchema = z.object({
  id: z.string(),
  kind: z.enum(["meeting", "research"]),
  title: z.string(),
  input: z.string(),
  notice: z.string().nullable(),
  sections: z.array(sectionSchema),
  createdAt: z.number(),
  updatedAt: z.number(),
});
export type SavedOutput = z.infer<typeof savedOutputSchema>;

const messageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  createdAt: z.number(),
});
export type ChatMessage = z.infer<typeof messageSchema>;

const conversationSchema = z.object({
  id: z.string(),
  title: z.string(),
  messages: z.array(messageSchema),
  updatedAt: z.number(),
});
export type Conversation = z.infer<typeof conversationSchema>;

const settingsSchema = z.object({
  displayName: z.string(),
  jobRole: z.string(),
  detail: z.enum(["concise", "detailed"]),
});
export type Settings = z.infer<typeof settingsSchema>;
export type DetailLevel = Settings["detail"];

export const outputsStore = createPersistentStore<Array<SavedOutput>>(
  "wpa.outputs.v1",
  z.array(savedOutputSchema),
  [],
);
export const conversationsStore = createPersistentStore<Array<Conversation>>(
  "wpa.conversations.v1",
  z.array(conversationSchema),
  [],
);
export const settingsStore = createPersistentStore<Settings>("wpa.settings.v1", settingsSchema, {
  displayName: "",
  jobRole: "",
  detail: "detailed",
});

export function useSavedOutputs(kind: SavedOutput["kind"]): Array<SavedOutput> {
  const all = outputsStore.useValue();
  return all.filter((item) => item.kind === kind);
}

export function useUpsertOutput(): (item: SavedOutput) => void {
  return useCallback((item: SavedOutput) => {
    outputsStore.update((previous) => [item, ...previous.filter((p) => p.id !== item.id)]);
  }, []);
}

export function deleteOutput(id: string): void {
  outputsStore.update((previous) => previous.filter((p) => p.id !== id));
}

export function newId(): string {
  return crypto.randomUUID();
}
