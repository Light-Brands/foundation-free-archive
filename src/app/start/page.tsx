import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AssistantDoors } from "@/components/AssistantDoors";
import { deployUrl } from "@/lib/start/deploy-url";
import { startEnabled } from "@/lib/start/ready-params";
import { StartSteps } from "./StartSteps";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Start your command center",
  description: "Three steps to your own command center, in your own accounts.",
};

export default function StartPage() {
  if (!startEnabled()) notFound();
  return (
    <main className="public mx-auto min-h-dvh max-w-2xl px-5 py-16">
      <p className="kicker">Foundation</p>
      <h1 className="mt-2 text-3xl text-ink">Your command center, in three steps</h1>
      <p className="mt-3 text-lg text-ink-muted">Everything lives in your own accounts, on free plans. You upgrade only when you grow.</p>

      <StartSteps deploy={deployUrl()} />

      <section className="mt-14">
        <h2 className="text-xl text-ink">Stuck?</h2>
        <ul className="mt-3 space-y-2 text-ink-muted">
          <li>
            I closed the tab during the deploy: open your{" "}
            <a className="underline underline-offset-4" href="https://vercel.com/dashboard" target="_blank" rel="noreferrer">Vercel dashboard</a>{" "}
            and find the <code>command-center</code> project.
          </li>
          <li>The deploy failed: open the failed deployment and read the last lines of its log, which usually name the missing or invalid setting. Fix it, then press Redeploy.</li>
          <li>I forgot my PIN: change <code>FOUNDATION_PIN</code> in Vercel under Settings, Environment Variables, then Redeploy.</li>
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="text-xl text-ink">Then, your assistant</h2>
        <div className="mt-4">
          <AssistantDoors repo={null} chosen={null} />
        </div>
      </section>
    </main>
  );
}
