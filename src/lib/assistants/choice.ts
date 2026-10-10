import type { Queryable } from "@/lib/db/types";
import { doorById, type DoorId } from "./doors";

const KEY = "assistant_door";

export async function getChosenDoor(db: Queryable): Promise<DoorId | null> {
  const rows = await db.query<{ value: string }>("select value from core_settings where key = $1", [KEY]);
  const id = rows[0]?.value;
  return id && doorById(id) ? (id as DoorId) : null;
}

export async function setChosenDoor(db: Queryable, id: string): Promise<{ ok: boolean }> {
  if (!doorById(id)) return { ok: false };
  await db.query(
    "insert into core_settings (key, value, at) values ($1, $2, now()) on conflict (key) do update set value = excluded.value, at = now()",
    [KEY, id],
  );
  return { ok: true };
}
