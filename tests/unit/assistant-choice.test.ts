import { describe, it, expect } from "vitest";
import { getChosenDoor, setChosenDoor } from "@/lib/assistants/choice";
import { coreDb } from "../support/db";

describe("the chosen door", () => {
  it("starts empty, saves a known door and refuses an unknown one", async () => {
    const db = await coreDb();
    expect(await getChosenDoor(db)).toBeNull();
    expect((await setChosenDoor(db, "codex")).ok).toBe(true);
    expect(await getChosenDoor(db)).toBe("codex");
    expect((await setChosenDoor(db, "nope")).ok).toBe(false);
    expect(await getChosenDoor(db)).toBe("codex");
  });
});
