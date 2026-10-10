import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AssistantDoors } from "@/components/AssistantDoors";
import { readyParams, startEnabled } from "@/lib/start/ready-params";
import { ReadyMark } from "./ReadyMark";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "You're live",
  description: "Your command center is deployed. Open it and pick your assistant.",
};

const big = "mt-6 inline-flex min-h-12 items-center rounded-full bg-highlight px-8 font-label text-[11px] uppercase tracking-[0.15em] text-on-highlight";

export default async function ReadyPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!startEnabled()) notFound();
  const r = readyParams(await searchParams);
  return (
    <main className="public mx-auto min-h-dvh max-w-2xl px-5 py-16">
      <ReadyMark />
      <p className="kicker">Foundation</p>
      <h1 className="mt-2 text-3xl text-ink">You&apos;re live</h1>
      <p className="mt-3 text-lg text-ink-muted">Your command center is deployed in your own accounts.</p>

      {r.siteUrl ? (
        <a href={r.siteUrl} className={big}>Open my command center</a>
      ) : r.dashboardUrl ? (
        <a href={r.dashboardUrl} className={big}>Find your command center on Vercel</a>
      ) : (
        <a href="https://vercel.com/dashboard" className={big}>Find your command center on Vercel</a>
      )}
      <p className="mt-4 text-ink-muted">Sign in with the PIN you just chose.</p>

      <section className="mt-14">
        <h2 className="text-xl text-ink">Then, your assistant</h2>
        <div className="mt-4">
          <AssistantDoors repo={r.repo} chosen={null} />
        </div>
      </section>
    </main>
  );
}
