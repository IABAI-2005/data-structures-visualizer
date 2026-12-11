import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PageShell, { NoteCard } from "../components/PageShell.jsx";
import {
  ComplexityPill,
  Controls,
  EmptyHint,
  Field,
  Narration,
  OpButton,
  inputCls,
} from "../components/ui.jsx";
import { useStepper, uid, F } from "../lib/stepper.js";

const CAPACITY = 8;
const BASE_ADDR = 0x3a00;

const CODE = [
  "enqueue(value):                  // add at the rear",
  "  if rear == capacity - 1:       // no space at the end",
  '      error "queue is full"',
  "  rear++;  arr[rear] = value",
  "  if front == -1: front = 0      // first element",
  "",
  "dequeue():                       // remove from the front",
  "  if front == -1 or front > rear:",
  '      error "queue underflow"',
  "  removed = arr[front]",
  "  front++                        // nothing shifts!",
  "  return removed",
  "",
  "mergeQueues(q1, q2):             // Section example",
  "  while q1 not empty: result.enqueue(q1.dequeue())",
  "  while q2 not empty: result.enqueue(q2.dequeue())",
];

const st = (slots, front, rear, message, opts = {}) =>
  F({ slots: slots.map((s) => (s ? { ...s } : null)), front, rear }, message, opts);

/* -------------------------------- generators ------------------------------- */

function stepsEnqueue(slots, front, rear, v) {
  const frames = [];
  if (rear >= CAPACITY - 1) {
    return [st(slots, front, rear, `rear = ${rear} = capacity - 1 → the queue is full at the rear (front-side slots are wasted — a circular queue fixes this).`, { codeLine: 2, error: true })];
  }
  frames.push(st(slots, front, rear, `enqueue(${v}) — new elements always enter at the rear.`, { codeLine: 0 }));
  frames.push(st(slots, front, rear, `Increment rear → ${rear + 1}.`, { pointers: { rearAt: rear + 1 }, codeLine: 3 }));
  const cell = { key: uid(), value: v };
  const next = [...slots.map((s) => (s ? { ...s } : null))];
  next[rear + 1] = cell;
  const newFront = front === -1 ? 0 : front;
  frames.push(
    st(next, newFront, rear + 1, `arr[${rear + 1}] = ${v}${front === -1 ? ", and front becomes 0 — the first element arrived." : "."}`, {
      highlights: { [cell.key]: "target" },
      pointers: { rearAt: rear + 1, frontAt: newFront },
      codeLine: 3,
    })
  );
  frames.push(st(next, newFront, rear + 1, `Enqueue is O(1).`));
  return frames;
}

function stepsDequeue(slots, front, rear) {
  const frames = [];
  if (front === -1 || front > rear) {
    return [st(slots, front, rear, `front = ${front} → the queue is empty. "Queue underflow".`, { codeLine: 8, error: true })];
  }
  const cell = slots[front];
  frames.push(st(slots, front, rear, `dequeue() — elements leave from the front (FIFO).`, { codeLine: 6 }));
  frames.push(st(slots, front, rear, `Read arr[${front}] = ${cell.value} — the element that has waited the longest.`, {
    highlights: { [cell.key]: "warn" },
    pointers: { frontAt: front, rearAt: rear },
    codeLine: 9,
  }));
  const next = [...slots.map((s) => (s ? { ...s } : null))];
  next[front] = { key: cell.key, value: cell.value, consumed: true };
  frames.push(st(next, front + 1, rear, `front++ → ${front + 1}. Notice: nothing shifts — the slot is simply abandoned.`, {
    pointers: { frontAt: front + 1, rearAt: rear },
    aux: { popped: cell.value },
    codeLine: 10,
  }));
  frames.push(st(next, front + 1, rear, `Dequeue is O(1) — that is the whole point of using front/rear indices instead of shifting.`));
  return frames;
}

function stepsDisplay(slots, front, rear) {
  const frames = [];
  if (front === -1 || front > rear) {
    return [st(slots, front, rear, `The queue is empty.`, { error: true })];
  }
  frames.push(st(slots, front, rear, `Display — walk from front to rear.`, { aux: { out: [] } }));
  const out = [];
  for (let i = front; i <= rear; i++) {
    out.push(slots[i].value);
    frames.push(st(slots, front, rear, `arr[${i}] = ${slots[i].value}`, {
      highlights: { [slots[i].key]: "active" },
      pointers: { frontAt: front, rearAt: rear, walk: i },
      aux: { out: [...out] },
    }));
  }
  frames.push(st(slots, front, rear, `Front → rear: ${out.join(" · ")}`, { aux: { out } }));
  return frames;
}

function stepsMerge(slots, front, rear) {
  const frames = [];
  if (front === -1 || front > rear) {
    return [st(slots, front, rear, `queue1 is empty — nothing to merge.`, { error: true })];
  }
  const q1 = [];
  for (let i = front; i <= rear; i++) q1.push(slots[i].value);
  const q2 = [11, 6];
  frames.push(
    st(slots, front, rear, `MergeQueues(queue1, queue2) — dequeue every element of queue1, then queue2, enqueuing into a result queue.`, {
      aux: { merging: true, q2, result: [] },
    })
  );
  const result = [];
  let f = front;
  for (let i = 0; i < q1.length; i++) {
    result.push(q1[i]);
    frames.push(st(slots, f, rear, `queue1.dequeue() → ${q1[i]} — enqueue it into the result.`, {
      highlights: { [slots[f].key]: "active" },
      pointers: { frontAt: f, rearAt: rear },
      aux: { merging: true, q2, result: [...result] },
    }));
    f++;
  }
  for (const x of q2) {
    result.push(x);
    frames.push(st(slots, f, rear, `queue2.dequeue() → ${x} — appended after queue1's elements.`, {
      aux: { merging: true, q2, result: [...result] },
    }));
  }
  frames.push(st(slots, f, rear, `Merged queue: ${result.join(" · ")}. Each element is moved exactly once → O(n + m).`, {
    aux: { merging: true, q2, result: [...result] },
  }));
  return frames;
}

/* ----------------------------------- view ---------------------------------- */

function QueueCell({ cell, index, role, tags }) {
  const consumed = cell?.consumed;
  return (
    <div className="relative flex flex-col items-center">
      <div className="absolute -top-6 flex h-5 items-center gap-1">
        <AnimatePresence>
          {tags.map((t) => (
            <motion.span
              key={t.label}
              layoutId={`q-${t.label}`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className={`rounded px-1.5 font-mono text-[10px] font-bold ${t.cls}`}
            >
              {t.label}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      <motion.div
        layout
        initial={{ opacity: 0, x: -70, scale: 0.7 }}
        animate={{ opacity: consumed ? 0.28 : role === "danger" ? 0.3 : 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: -80, scale: 0.6, transition: { duration: 0.28 } }}
        transition={{ type: "spring", stiffness: 380, damping: 26 }}
        className={`flex h-14 w-14 items-center justify-center rounded-lg border font-mono text-sm font-bold ${
          !cell
            ? "border-dashed border-slate-600/40 bg-ink-900/30 text-slate-700"
            : consumed
            ? "border-slate-700/40 bg-ink-950/40 text-slate-600 line-through"
            : "border-slate-500/40 bg-ink-800/80 text-white"
        }`}
      >
        <motion.span
          animate={
            role && !consumed
              ? {
                  boxShadow:
                    role === "target"
                      ? "0 0 0 2px rgba(52,211,153,0.9), 0 0 20px rgba(52,211,153,0.5)"
                      : role === "danger"
                      ? "0 0 0 2px rgba(248,113,113,0.9), 0 0 20px rgba(248,113,113,0.5)"
                      : role === "warn"
                      ? "0 0 0 2px rgba(251,191,36,0.9), 0 0 20px rgba(251,191,36,0.45)"
                      : "0 0 0 2px rgba(129,140,248,0.9), 0 0 20px rgba(99,102,241,0.5)",
                }
              : { boxShadow: "0 0 0 0px rgba(0,0,0,0)" }
          }
          className="absolute inset-0 rounded-lg"
        />
        {cell ? cell.value : "·"}
      </motion.div>
      <span className="mt-1.5 font-mono text-[10px] text-slate-500">{index}</span>
      <span className="font-mono text-[8.5px] text-slate-700">{cell && !consumed ? "0x" + (BASE_ADDR + index * 4).toString(16).toUpperCase() : "—"}</span>
    </div>
  );
}

const OPS = [
  ["enqueue", "Enqueue", "brand"],
  ["dequeue", "Dequeue", "rose"],
  ["display", "Display", "mint"],
  ["merge", "Merge Queues", "amber"],
];

function initSlots() {
  const arr = Array(CAPACITY).fill(null);
  [1, 2, 3].forEach((v, i) => (arr[i] = { key: uid(), value: v }));
  return arr;
}

export default function QueuePage() {
  const stepper = useStepper();
  const [slots, setSlots] = useState(initSlots);
  const [front, setFront] = useState(0);
  const [rear, setRear] = useState(2);
  const [op, setOp] = useState("enqueue");
  const [value, setValue] = useState("5");

  const frame = stepper.frame;
  const view = frame?.state ?? { slots, front, rear };
  const hl = frame?.highlights ?? {};
  const ptr = frame?.pointers ?? {};
  const aux = frame?.aux ?? {};

  const run = () => {
    const v = Number.isNaN(parseInt(value, 10)) ? 0 : parseInt(value, 10);
    let frames, commit;
    if (op === "enqueue") {
      frames = stepsEnqueue(view.slots, view.front, view.rear, v);
      if (!frames[frames.length - 1].error) {
        const next = [...view.slots.map((s) => (s ? { ...s } : null))];
        next[view.rear + 1] = { key: uid(), value: v };
        commit = [next, view.front === -1 ? 0 : view.front, view.rear + 1];
      }
    } else if (op === "dequeue") {
      frames = stepsDequeue(view.slots, view.front, view.rear);
      if (!frames[frames.length - 1].error) {
        const next = [...view.slots.map((s) => (s ? { ...s } : null))];
        next[view.front] = { ...next[view.front], consumed: true };
        commit = [next, view.front + 1, view.rear];
      }
    } else if (op === "display") {
      frames = stepsDisplay(view.slots, view.front, view.rear);
    } else if (op === "merge") {
      frames = stepsMerge(view.slots, view.front, view.rear);
    }
    if (commit) {
      setSlots(commit[0]);
      setFront(commit[1]);
      setRear(commit[2]);
    }
    stepper.run(frames, true);
  };

  const frontAt = ptr.frontAt !== undefined ? ptr.frontAt : view.front;
  const rearAt = ptr.rearAt !== undefined ? ptr.rearAt : view.rear;
  const isEmpty = view.front === -1 || view.front > view.rear;

  return (
    <PageShell
      icon={<QueueIcon />}
      title="Queue"
      description={
        "FIFO — First In, First Out (Queue section). People queue for a bus: the first to arrive is the first to board. Enqueue enters at the rear, dequeue leaves from the front, and neither ever shifts the other elements."
      }
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-xs text-slate-500">enqueue · dequeue</span>
        </>
      }
      codeTitle="Queue — array implementation (Section 5)"
      code={CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <>
          <NoteCard title="front & rear">
            The section tracks indices: initially front = rear = -1. After the first enqueue both become 0, and each
            dequeue just advances front — try dequeuing twice and watch the abandoned slots.
          </NoteCard>
          <NoteCard title="Why circular queues exist">
            When rear hits the end, enqueue fails even if the front slots are free. A circular queue wraps rear back to
            index 0 to reuse that space.
          </NoteCard>
        </>
      }
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {OPS.map(([id, label, tone]) => (
            <OpButton key={id} active={op === id} tone={tone} onClick={() => setOp(id)}>
              {label}
            </OpButton>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-4">
          {op === "enqueue" && (
            <Field label="Value">
              <input className={inputCls} type="number" value={value} onChange={(e) => setValue(e.target.value)} />
            </Field>
          )}
          <button
            onClick={run}
            className="rounded-xl bg-gradient-to-r from-amber-300 to-orange-500 px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-[0_8px_24px_-8px_rgba(251,191,36,0.7)] transition hover:brightness-110 active:scale-95"
          >
            Run “{OPS.find((o) => o[0] === op)[1]}”
          </button>
          <span className="ml-auto font-mono text-xs text-slate-500">
            front = {view.front} · rear = {view.rear} · size = {isEmpty ? 0 : view.rear - view.front + 1}
          </span>
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        {isEmpty && !aux.merging ? (
          <EmptyHint>The queue is empty (front &gt; rear) — enqueue something.</EmptyHint>
        ) : (
          <>
            {/* entry / exit hints */}
            <div className="mb-1 flex justify-between font-mono text-[10px] tracking-wider text-slate-500 uppercase">
              <span>← exit (front)</span>
              <span>entry (rear) →</span>
            </div>
            <div className="overflow-x-auto pb-4 pt-6">
              <div className="flex min-w-max gap-2 px-1">
                <AnimatePresence initial={false}>
                  {view.slots.map((cell, i) => {
                    const tags = [];
                    if (i === frontAt) tags.push({ label: "FRONT", cls: "bg-flare-400 text-ink-950" });
                    if (i === rearAt) tags.push({ label: "REAR", cls: "bg-mint-400 text-ink-950" });
                    if (ptr.walk === i) tags.push({ label: "i", cls: "bg-brand-500 text-white" });
                    return <QueueCell key={i} cell={cell} index={i} role={cell ? hl[cell.key] : null} tags={tags} />;
                  })}
                </AnimatePresence>
              </div>
            </div>
          </>
        )}

        {aux.merging && (
          <div className="mt-4 space-y-2 border-t border-slate-700/30 pt-4">
            <p className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">queue2: {aux.q2?.join(" · ")}</p>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] tracking-wider text-slate-500 uppercase">result:</span>
              <div className="flex gap-1.5">
                <AnimatePresence>
                  {(aux.result ?? []).map((v, i) => (
                    <motion.span
                      key={`${i}-${v}`}
                      initial={{ opacity: 0, y: 14, scale: 0.6 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-300/40 bg-amber-300/10 font-mono text-sm font-bold text-amber-200"
                    >
                      {v}
                    </motion.span>
                  ))}
                </AnimatePresence>
                {(aux.result ?? []).length === 0 && <span className="font-mono text-xs text-slate-600">empty</span>}
              </div>
            </div>
          </div>
        )}

        {aux.popped !== undefined && !aux.merging && (
          <div className="mt-3 border-t border-slate-700/30 pt-3 font-mono text-xs text-slate-400">
            dequeued: <span className="text-amber-300">{aux.popped}</span>
          </div>
        )}
      </div>

      <Narration message={frame?.message} error={frame?.error} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function QueueIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2.5" y="9" width="4.5" height="6" rx="1" />
      <rect x="9.5" y="9" width="4.5" height="6" rx="1" />
      <rect x="16.5" y="9" width="4.5" height="6" rx="1" />
    </svg>
  );
}
