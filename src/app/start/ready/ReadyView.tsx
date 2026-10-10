"use client";

import { useEffect, useState } from "react";
import { AssistantDoors } from "@/components/AssistantDoors";
import { DEPLOY_MARK, deployTrusted, fromVercel } from "@/lib/start/ready-params";

type Props = { siteUrl: string | null; dashboardUrl: string | null; repo: string | null };

const big = "mt-6 inline-flex min-h-12 items-center rounded-full bg-highlight px-8 font-label text-[11px] uppercase tracking-[0.15em] text-on-highlight";

// Anyone can craft a /start/ready link. The returned values are used only when this browser pressed Deploy on
// /start within the last hour. Until that check passes, the page renders the safe fallback, also in server HTML.
export function ReadyView({ siteUrl, dashboardUrl, repo }: Props) {
  const [trusted, setTrusted] = useState(false);

  useEffect(() => {
    let ok = false;
    // One use: the genuine redirect from Vercel arrives first, so a later crafted link finds no marker.
    try {
      ok = deployTrusted(window.localStorage.getItem(DEPLOY_MARK)) && fromVercel(document.referrer);
    } catch { /* untrusted */ }
    try { window.localStorage.removeItem(DEPLOY_MARK); } catch { /* fine */ }
    setTrusted(ok);
    if (ok) { try { window.localStorage.setItem("foundation.start.deployed", "1"); } catch { /* fine */ } }
  }, []);

  if (!trusted) {
    return (
      <>
        <h1 className="mt-2 text-3xl text-ink">Find your command center</h1>
        <p className="mt-3 text-lg text-ink-muted">Your command center lives in your own Vercel account.</p>
        <a href="https://vercel.com/dashboard" className={big}>Find your command center on Vercel</a>
        <p className="mt-4 text-ink-muted">Sign in with the PIN you chose when you deployed.</p>
        <section className="mt-14">
          <h2 className="text-xl text-ink">Then, your assistant</h2>
          <div className="mt-4"><AssistantDoors repo={null} chosen={null} /></div>
        </section>
      </>
    );
  }

  return (
    <>
      <h1 className="mt-2 text-3xl text-ink">You&apos;re live</h1>
      <p className="mt-3 text-lg text-ink-muted">Your command center is deployed in your own accounts.</p>
      {siteUrl ? (
        <a href={siteUrl} className={big}>Open my command center</a>
      ) : (
        <a href={dashboardUrl ?? "https://vercel.com/dashboard"} className={big}>Find your command center on Vercel</a>
      )}
      <p className="mt-4 text-ink-muted">Sign in with the PIN you just chose.</p>
      {siteUrl || repo ? (
        <p className="mt-2 text-sm text-ink-muted">
          {siteUrl ? <>Site: {siteUrl}. </> : null}
          {repo ? <>Repository: {repo}. </> : null}
          Check this is yours.
        </p>
      ) : null}
      <section className="mt-14">
        <h2 className="text-xl text-ink">Then, your assistant</h2>
        <div className="mt-4"><AssistantDoors repo={repo} chosen={null} /></div>
      </section>
    </>
  );
}
