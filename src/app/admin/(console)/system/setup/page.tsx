import { liveLights } from "@/lib/setup/live";
import { AssistantDoors } from "@/components/AssistantDoors";
import { getChosenDoor } from "@/lib/assistants/choice";
import { repoWhere } from "@/lib/claude/repo";
import { readEnv } from "@/lib/env";
import { chooseDoorAction } from "./actions";
import { stackStatus } from "@/lib/setup/steps";
import { getDb, storageMode } from "@/lib/db";
import { connectionStatuses, emailSendingActive } from "@/lib/data/connections";
import { StatusLight } from "@/components/StatusLight";
import { PromptBox } from "@/components/PromptBox";
import { customHref } from "@/lib/links";
import { PageHeader } from "@/components/frame/PageHeader";
import { WorkWithClaude } from "@/components/WorkWithClaude";
import { readPrompt } from "@/lib/prompts";
import { DictionaryKicker } from "@/components/frame/DictionaryKicker";

const LIGHT_LABEL = { done: "Live", next: "Your next step", later: "Coming up" } as const;

export default async function SetupPage() {
  const db = await getDb().catch(() => "error" as const);
  const database = db === "error" ? "error" : db ? "ok" : "preview";
  const live = db && db !== "error" ? db : null;
  const { repo } = await repoWhere();
  const env = process.env;
  const lights = liveLights({
    onVercel: env.VERCEL === "1",
    productionUrl: env.VERCEL_PROJECT_PRODUCTION_URL || null,
    businessName: readEnv().businessName,
    database,
    aiRoute: env.VERCEL === "1" && Boolean(env.VERCEL_OIDC_TOKEN || env.AI_GATEWAY_API_KEY),
    repo,
  });
  const chosen = live ? await getChosenDoor(live).catch(() => null) : null;
  const steps = stackStatus(process.env, { storage: storageMode(), connections: await connectionStatuses(live), emailSending: await emailSendingActive(live) });
  const lesson = await readPrompt("work-with-claude");
  return (
    <div className="space-y-8">
      <PageHeader
        kicker={<DictionaryKicker page="system/setup" fallback="Settings · Set up" />}
        title="Your stack, step by step"
        lede={<>Each step adds something real to your command center. Do it yourself with a prompt for Claude, or have Light Brands set it up.</>}
      />
      <section aria-labelledby="live-h" className="surface p-card">
        <h2 id="live-h" className="text-lg text-admin-ink">You&apos;re live</h2>
        <ul className="mt-3 space-y-3">
          {lights.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <StatusLight state={l.state} label={l.state === "done" ? "Live" : "Your next step"} />
              <span className="text-admin-ink">{l.label}</span>
              <span className="text-sm text-admin-muted">{l.detail}</span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="assistant-h" className="space-y-3">
        <h2 id="assistant-h" className="text-lg text-admin-ink">Pick your assistant</h2>
        <AssistantDoors repo={repo} chosen={chosen} choose={chooseDoorAction} />
      </section>
      <ol className="space-y-4">
        {steps.map((s, i) => (
          <li key={s.id} className="surface p-card">
            <div className="flex items-center gap-3">
              <StatusLight state={s.status} label={LIGHT_LABEL[s.status]} />
              <p className="font-mono text-xs text-admin-muted">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="text-lg text-admin-ink">{s.label}</h2>
              <span className="kicker ml-auto">{LIGHT_LABEL[s.status]}</span>
            </div>
            <p className="mt-2 text-sm text-admin-muted">{s.unlocks}</p>
            {s.status === "next" && s.prompt && (
              <div className="mt-4"><PromptBox name={s.prompt} title={`Do it with Claude: ${s.label}`} primary /></div>
            )}
            {s.status === "later" && s.prompt && (
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-admin-muted">Show the prompt</summary>
                <div className="mt-3"><PromptBox name={s.prompt} title={`Do it with Claude: ${s.label}`} /></div>
              </details>
            )}
            {s.status !== "done" && s.custom && (
              <a className="btn-quiet mt-4" href={customHref("system", `setup-${s.id}`)} target="_blank" rel="noreferrer">Have Light Brands set it up</a>
            )}
          </li>
        ))}
      </ol>
      <WorkWithClaude prompt={lesson} />
    </div>
  );
}
