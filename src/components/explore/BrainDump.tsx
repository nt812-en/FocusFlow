/**
 * BrainDump — empty the mental tabs, then let Flow sort the pile.
 *
 * NEURODIVERGENT RATIONALE:
 * A working memory crammed with half-thoughts ("buy milk, I'm anxious about
 * Friday, reply to Sam, why am I like this") is paralysing. Getting it OUT in
 * one messy stream is a known relief; the harder part — turning chaos into
 * something actionable — is exactly where AI earns its keep. Flow sorts the dump
 * into Tasks (do), Notes (remember) and Feelings (acknowledge), so the user sees
 * order without having to manufacture it. One tap turns any task into a tiny,
 * de-paralysed plan.
 */
import type { ComponentType } from "react";
import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "../../state/AppContext";
import type { MicroStep, Task } from "../../state/AppContext";
import { useUI } from "../../state/ui";
import { breakdownTask, declutterBrainDump } from "../../lib/ai";
import type { DeclutterResult } from "../../lib/ai";
import { Button } from "../ui/Button";
import type { IconProps } from "../icons";
import { Check, Bookmark, Heart } from "../icons";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export function BrainDump() {
  const { dispatch } = useApp();
  const { navigate, setTodayFocus } = useUI();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<DeclutterResult | null>(null);
  const [planning, setPlanning] = useState<string | null>(null);

  async function declutter() {
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    const res = await declutterBrainDump(body);
    setResult(res);
    setBusy(false);
  }

  async function planTask(title: string) {
    if (planning) return;
    setPlanning(title);
    const task: Task = { id: uid(), title, steps: [], createdAt: Date.now() };
    dispatch({ type: "ADD_TASK", task });
    const { steps } = await breakdownTask(title);
    const micro: MicroStep[] = steps.map((s) => ({ id: uid(), text: s, done: false }));
    dispatch({ type: "SET_TASK_STEPS", taskId: task.id, steps: micro });
    setPlanning(null);
    setTodayFocus("plan");
    navigate({ tab: "today", focus: "plan" });
  }

  if (!result) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Pour everything out — tasks, worries, random ideas, all of it. No order
          needed. Flow will untangle it.
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={7}
          placeholder={"buy milk\nemail Sam back\nkind of dreading Friday\nidea: repaint the shelf\nfeeling behind on everything"}
          className="calm-scroll w-full resize-y rounded-2xl border border-hairline bg-surface-raised/70 px-4 py-3 text-ink placeholder:text-muted/70 focus:border-sage-deep"
        />
        <div className="flex justify-end">
          <Button onClick={declutter} disabled={!text.trim() || busy}>
            {busy ? "Flow is sorting…" : "Declutter with Flow"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Bucket
        title="Tasks"
        Icon={Check}
        empty="No to-dos in there — nice."
        items={result.tasks}
        render={(t) => (
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-ink">{t}</span>
            <button
              type="button"
              onClick={() => planTask(t)}
              disabled={planning !== null}
              className="shrink-0 rounded-full bg-sage-deep px-3 py-1 text-xs font-medium text-on-accent disabled:opacity-50"
            >
              {planning === t ? "Planning…" : "Plan this →"}
            </button>
          </div>
        )}
      />
      <Bucket
        title="Notes"
        Icon={Bookmark}
        empty="Nothing to file away."
        items={result.notes}
        render={(t) => <span className="text-sm text-body">{t}</span>}
      />
      <Bucket
        title="Feelings"
        Icon={Heart}
        empty="No feelings flagged — that's okay too."
        items={result.feelings}
        render={(t) => <span className="text-sm text-body">{t}</span>}
      />

      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">
          {result.source === "ai" ? "sorted with AI" : "sorted offline"}
        </span>
        <Button
          variant="ghost"
          onClick={() => {
            setResult(null);
            setText("");
          }}
        >
          New dump
        </Button>
      </div>
    </div>
  );
}

function Bucket({
  title,
  Icon,
  items,
  empty,
  render,
}: {
  title: string;
  Icon: ComponentType<IconProps>;
  items: string[];
  empty: string;
  render: (item: string) => React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-sm font-medium text-ink">
        <Icon size={16} className="text-sage-deep" />
        {title}
        <span className="text-muted">· {items.length}</span>
      </p>
      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-hairline px-4 py-3 text-xs text-muted">
          {empty}
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((t, i) => (
            <motion.li
              key={t + i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="rounded-2xl border border-hairline bg-surface-raised/60 px-4 py-3"
            >
              {render(t)}
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
