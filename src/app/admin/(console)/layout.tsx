import { AdminFrame } from "@/components/frame/AdminFrame";
import { PreviewBanner } from "@/components/PreviewBanner";
import { buildSections, buildSettings } from "@/lib/layout/sections";
import { storageMode } from "@/lib/db";
import { loadBrand, loadInboxCount, loadProfile } from "@/lib/data/safe";
import { RepoProvider } from "@/components/RepoProvider";
import { repoWhere, localFolder } from "@/lib/claude/repo";
import { headers } from "next/headers";
import { getDb } from "@/lib/db";
import { getChosenDoor } from "@/lib/assistants/choice";
import { doorById, FIRST_MESSAGE } from "@/lib/assistants/doors";
import { chiefName } from "@/lib/dictionary/prompt";

export const dynamic = "force-dynamic";

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  // The frame reads through the safe loaders, so it stands when the database fails and the page's error shows inside it.
  const [profile, brand, waiting] = await Promise.all([loadProfile(), loadBrand(), loadInboxCount()]);
  // The folder goes to the browser only for a session on this computer; anywhere else the owner names it in the menu.
  const found = await repoWhere();
  const host = (await headers()).get("host");
  const where = { ...found, folder: localFolder(found.folder, host, process.env.VERCEL === "1") };
  // The assistant the owner chose leads the Open in button. Preview or a database error means no choice, and the frame stands.
  let door: { id: string; name: string; href: string } | null = null;
  try {
    const db = await getDb();
    const id = db ? await getChosenDoor(db) : null;
    const chosen = id ? doorById(id) : undefined;
    if (chosen) door = { id: chosen.id, name: chosen.name, href: chosen.open(where.repo, FIRST_MESSAGE).href };
  } catch (err) {
    console.error("chosen assistant lookup failed", err);
  }
  const badges = { "command.inbox": waiting };
  return (
    <RepoProvider value={{ ...where, door }}>
    <AdminFrame
      businessName={profile.business}
      chiefName={chiefName(profile)}
      logoUrl={brand.logoUrl}
      sections={buildSections(badges)}
      settings={buildSettings(badges)}
      banner={storageMode() === "preview" ? <PreviewBanner /> : undefined}
    >
      {children}
    </AdminFrame>
    </RepoProvider>
  );
}
