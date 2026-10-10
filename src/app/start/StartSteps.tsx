"use client";

import { useSyncExternalStore } from "react";
import { DEPLOY_NONCE } from "@/lib/start/ready-params";
import { deployUrl, START_ORIGIN } from "@/lib/start/deploy-url";

const ACCOUNTS = "foundation.start.accounts";
const DEPLOYED = "foundation.start.deployed";

// Progress lives in this browser only. Storage can be blocked, so every read and write is guarded. A step ticked while storage is blocked is remembered here for the life of the page.
const memory = new Set<string>();
function read(key: string): boolean {
  if (memory.has(key)) return true;
  try { return window.localStorage.getItem(key) === "1"; } catch { return false; }
}
// The write also tells this tab's subscribers, because the browser's storage event only reaches other tabs.
const listeners = new Set<() => void>();
function write(key: string) {
  memory.add(key);
  try { window.localStorage.setItem(key, "1"); } catch { /* the page works without memory */ }
  listeners.forEach((l) => l());
}
function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}
// Server and first hydration render both see false, so markup matches; the browser value follows.
function useStored(key: string): boolean {
  return useSyncExternalStore(subscribe, () => read(key), () => false);
}

function Light({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`mt-1.5 inline-block size-3 shrink-0 rounded-full border ${on ? "border-highlight bg-highlight" : "border-hairline bg-transparent"}`}
    />
  );
}

const pill = "inline-flex min-h-11 items-center rounded-full px-6 font-label text-[11px] uppercase tracking-[0.15em]";

// A one-time nonce binds the return trip to this browser. If anything throws, the plain link is followed and the
// ready page stays untrusted.
function goDeploy(e: React.MouseEvent<HTMLAnchorElement>) {
  try {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    const n = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    window.localStorage.setItem(DEPLOY_NONCE, JSON.stringify({ n, at: Date.now() }));
    e.preventDefault();
    window.location.href = deployUrl({ redirect: `${START_ORIGIN}/start/ready?n=${n}` });
  } catch { /* the link's own address is followed */ }
}

export function StartSteps({ deploy }: { deploy: string }) {
  const accounts = useStored(ACCOUNTS);
  const deployed = useStored(DEPLOYED);

  return (
    <ol className="mt-10 space-y-8">
      <li className="flex gap-4">
        <Light on={accounts} />
        <div>
          <h2 className="text-xl text-ink">1. Your accounts</h2>
          <p className="mt-1 text-ink-muted">Do you have a GitHub account? It is free, and it is where your copy of the command center will live.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => write(ACCOUNTS)}
              className={`${pill} bg-highlight text-on-highlight`}
            >
              Yes, I&apos;m ready
            </button>
            <a href="https://github.com/signup" target="_blank" rel="noreferrer" className={`${pill} border border-hairline text-ink`}>
              Create one free
            </a>
          </div>
        </div>
      </li>
      <li className="flex gap-4">
        <Light on={deployed} />
        <div>
          <h2 className="text-xl text-ink">2. Deploy</h2>
          <p className="mt-1 text-ink-muted">One button copies the command center into your GitHub, puts it live on your Vercel and gives it its own database. You choose a PIN and type your business name.</p>
          <a href={deploy} onClick={goDeploy} className={`${pill} mt-4 bg-highlight text-on-highlight`}>
            Deploy my command center
          </a>
        </div>
      </li>
      <li className="flex gap-4">
        <Light on={deployed} />
        <div>
          <h2 className="text-xl text-ink">3. Open your command center</h2>
          <p className="mt-1 text-ink-muted">When the deploy finishes, Vercel brings you back here with the address of your new site.</p>
        </div>
      </li>
    </ol>
  );
}
