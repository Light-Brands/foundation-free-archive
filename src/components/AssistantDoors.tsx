import { ChooseDoorForm, type ChooseAction } from "@/components/ChooseDoorForm";
import { COST_LESSON, DOORS, FIRST_MESSAGE, type Door, type DoorId } from "@/lib/assistants/doors";

type Props = { repo: string | null; chosen: DoorId | null; /** A server action that saves the choice; when given, each card offers "Make this my assistant". */ choose?: ChooseAction };

function Card({ door, repo, chosen, large, choose }: { door: Door; repo: string | null; chosen: boolean; large: boolean; choose?: ChooseAction }) {
  const { href, prefilled } = door.open(repo, FIRST_MESSAGE);
  return (
    <li className={`rounded-control border border-admin-line bg-admin-hover ${large ? "p-5" : "p-4"}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className={`font-medium text-admin-ink ${large ? "text-lg" : "text-base"}`}>{door.name}</h3>
        <span className="text-xs text-admin-muted">{door.company}</span>
      </div>
      {chosen ? <p className="mt-1 text-xs font-medium text-admin-ink">Your assistant</p> : null}
      <p className="mt-2 text-sm text-admin-ink">{door.plan}</p>
      <p className="text-sm text-admin-muted">{door.monthly}</p>
      {door.free ? <p className="text-sm text-admin-muted">Free: {door.free}</p> : null}
      <p className="mt-1 text-xs text-admin-muted">
        <a className="underline decoration-admin-line-strong underline-offset-4 hover:decoration-accent" href={door.pricingUrl} target="_blank" rel="noreferrer">
          Prices as of {door.priceChecked}
        </a>
      </p>
      <details className="mt-3 text-sm text-admin-muted">
        <summary className="cursor-pointer text-admin-ink">First time? Connect GitHub</summary>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          {door.connect.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </details>
      <a
        className="mt-4 inline-flex min-h-11 items-center font-medium text-admin-ink underline decoration-admin-line-strong underline-offset-4 hover:decoration-accent"
        href={href}
        target="_blank"
        rel="noreferrer"
      >
        Open in {door.name}
      </a>
      {choose && !chosen ? (
        <ChooseDoorForm door={door.id} action={choose} />
      ) : null}
      {prefilled ? null : <p className="text-xs text-admin-muted">Choose your command-center repository when it asks.</p>}
    </li>
  );
}

export function AssistantDoors({ repo, chosen, choose }: Props) {
  const top = DOORS.filter((d) => d.placement === "top");
  const strong = DOORS.filter((d) => d.placement === "strong");
  const more = DOORS.filter((d) => d.placement === "more");
  return (
    <section className="space-y-4">
      <div className="space-y-1 text-sm text-admin-muted">
        {COST_LESSON.map((line) => <p key={line}>{line}</p>)}
      </div>
      <h2 className="text-lg text-admin-ink">Pick your direction</h2>
      <p className="text-sm text-admin-muted">If you already use an assistant, start there. If not, we recommend a frontier model.</p>
      <ul className="space-y-3">
        {top.map((d) => <Card key={d.id} door={d} repo={repo} chosen={chosen === d.id} large choose={choose} />)}
        {strong.map((d) => <Card key={d.id} door={d} repo={repo} chosen={chosen === d.id} large choose={choose} />)}
      </ul>
      <ul className="grid gap-3 sm:grid-cols-3">
        {more.map((d) => <Card key={d.id} door={d} repo={repo} chosen={chosen === d.id} large={false} choose={choose} />)}
      </ul>
    </section>
  );
}
