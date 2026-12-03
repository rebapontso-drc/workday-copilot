import { createFileRoute } from "@tanstack/react-router";
import { Settings as SettingsIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Disclaimer } from "@/components/app/disclaimer";
import { PageHeader } from "@/components/app/page-header";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { conversationsStore, outputsStore, settingsStore } from "@/lib/store";

const TITLE = "Settings — AI Workplace Productivity Assistant";
const DESC = "Manage your profile, response preferences and locally stored data.";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function ClearButton({
  label,
  description,
  onConfirm,
}: {
  label: string;
  description: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="text-destructive hover:text-destructive">
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{label}?</AlertDialogTitle>
          <AlertDialogDescription>{description} This can't be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SettingsPage() {
  const settings = settingsStore.useValue();
  const [name, setName] = useState(settings.displayName);
  const [role, setRole] = useState(settings.jobRole);
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    setName(settings.displayName);
    setRole(settings.jobRole);
  }, [settings.displayName, settings.jobRole]);

  const saveProfile = (): void => {
    if (name.trim().length > 60) {
      setNameError("Name must be 60 characters or fewer.");
      return;
    }
    setNameError(null);
    settingsStore.update((prev) => ({ ...prev, displayName: name.trim(), jobRole: role.trim() }));
    toast.success("Profile saved");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        icon={<SettingsIcon className="size-5" />}
        title="Settings"
        description="Personalise the assistant. Everything is stored only in this browser."
      />

      <div className="space-y-4 rounded-2xl border bg-card p-6 shadow-card">
        <h2 className="font-semibold">Profile</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Display name</Label>
            <Input
              id="name"
              value={name}
              placeholder="e.g. Alex Morgan"
              aria-invalid={nameError !== null}
              onChange={(e) => {
                setName(e.target.value);
              }}
            />
            {nameError !== null && <p className="text-xs text-destructive">{nameError}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Job role</Label>
            <Input
              id="role"
              value={role}
              placeholder="e.g. Project Manager"
              onChange={(e) => {
                setRole(e.target.value);
              }}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Used in your welcome message and to sign email drafts.
        </p>
        <Button onClick={saveProfile}>Save profile</Button>
      </div>

      <div className="space-y-4 rounded-2xl border bg-card p-6 shadow-card">
        <h2 className="font-semibold">Response detail</h2>
        <RadioGroup
          value={settings.detail}
          onValueChange={(value) => {
            const detail = value === "concise" ? "concise" : "detailed";
            settingsStore.update((prev) => ({ ...prev, detail }));
            toast.success("Preference saved");
          }}
          className="grid gap-3 sm:grid-cols-2"
        >
          {[
            { value: "concise", label: "Concise", text: "Shorter outputs with the essentials." },
            {
              value: "detailed",
              label: "Detailed",
              text: "More points, steps and recommendations.",
            },
          ].map((o) => (
            <Label
              key={o.value}
              htmlFor={o.value}
              className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
            >
              <RadioGroupItem id={o.value} value={o.value} className="mt-0.5" />
              <span>
                <span className="block font-medium">{o.label}</span>
                <span className="block text-sm font-normal text-muted-foreground">{o.text}</span>
              </span>
            </Label>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-4 rounded-2xl border bg-card p-6 shadow-card">
        <h2 className="font-semibold">Your data</h2>
        <p className="text-sm text-muted-foreground">
          Saved summaries, research and conversations live in this browser's local storage and are
          never sent anywhere.
        </p>
        <div className="flex flex-wrap gap-2">
          <ClearButton
            label="Delete saved outputs"
            description="All saved meeting summaries and research briefs will be removed."
            onConfirm={() => {
              outputsStore.reset();
              toast.success("Saved outputs deleted");
            }}
          />
          <ClearButton
            label="Delete chat history"
            description="All conversations will be removed."
            onConfirm={() => {
              conversationsStore.reset();
              toast.success("Chat history deleted");
            }}
          />
        </div>
      </div>

      <Disclaimer />
    </div>
  );
}
