// Warns, never fails, when an assistant door's price is more than 100 days old.
import { pathToFileURL } from "node:url";

export function staleDoors(doors, today, maxDays = 100) {
  return doors.filter((d) => {
    const t = Date.parse(`${d.priceChecked}T00:00:00Z`);
    return Number.isNaN(t) || (today.getTime() - t) / 86_400_000 > maxDays;
  }).map((d) => d.id);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { DOORS } = await import("../src/lib/assistants/doors.ts");
  const stale = staleDoors(DOORS, new Date());
  if (stale.length) console.log(`::warning::Recheck assistant prices for: ${stale.join(", ")}`);
  else console.log("Assistant prices are current.");
}
