"use server";
import { revalidatePath } from "next/cache";
import { getDb } from "@/lib/db";
import { PREVIEW_MESSAGE } from "@/lib/data/profile";
import { hasSession } from "@/lib/auth/session";
import { setChosenDoor } from "@/lib/assistants/choice";

export type ActionResult = { ok: boolean; message: string };

export async function chooseDoorAction(form: FormData): Promise<ActionResult> {
  if (!(await hasSession())) return { ok: false, message: "Your session ended. Enter your PIN again to save." };
  try {
    const db = await getDb();
    if (!db) return { ok: false, message: PREVIEW_MESSAGE };
    const door = form.get("door");
    const r = await setChosenDoor(db, typeof door === "string" ? door : "");
    if (!r.ok) return { ok: false, message: "That assistant is not on the list." };
    revalidatePath("/", "layout");
    return { ok: true, message: "Saved." };
  } catch (err) {
    console.error("chooseDoorAction failed", err);
    return { ok: false, message: "We could not save just now. Try again in a moment." };
  }
}
