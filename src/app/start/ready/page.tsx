import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readyParams, startEnabled } from "@/lib/start/ready-params";
import { ReadyView } from "./ReadyView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your command center",
  description: "Open your command center and pick your assistant.",
};

export default async function ReadyPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!startEnabled()) notFound();
  const r = readyParams(await searchParams);
  return (
    <main className="public mx-auto min-h-dvh max-w-2xl px-5 py-16">
      <p className="kicker">Foundation</p>
      <ReadyView n={r.n} siteUrl={r.siteUrl} dashboardUrl={r.dashboardUrl} repo={r.repo} />
    </main>
  );
}
