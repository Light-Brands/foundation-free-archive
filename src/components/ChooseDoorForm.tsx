"use client";
import { useActionState } from "react";
import type { ActionResult as Result } from "@/lib/assistants/result";
export type ChooseAction = (form: FormData) => Promise<Result>;

// The small form beside a door's open button. It says what happened, including the preview message with no database.
export function ChooseDoorForm({ door, action }: { door: string; action: ChooseAction }) {
  const [state, run, pending] = useActionState((_prev: Result | null, form: FormData) => action(form), null);
  return (
    <form action={run} className="mt-2">
      <input type="hidden" name="door" value={door} />
      <button type="submit" disabled={pending} className="btn-quiet md:min-h-11">Make this my assistant</button>
      <p role="status" className={`mt-1 text-xs empty:hidden ${state?.ok ? "text-admin-muted" : "text-admin-ink"}`}>{state?.message}</p>
    </form>
  );
}
