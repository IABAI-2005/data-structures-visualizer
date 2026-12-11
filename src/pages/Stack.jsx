import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PageShell, { NoteCard } from "../components/PageShell.jsx";
import {
  ComplexityPill,
  Controls,
  Field,
  Narration,
  OpButton,
  inputCls,
} from "../components/ui.jsx";
import { useStepper, uid, F } from "../lib/stepper.js";

const CAPACITY = 6;

const CODE = [
  "push(value):",
  "  if isFull():                  // top == capacity - 1",
  '      error "stack overflow!"',
  "  stackArray[++top] = value     // increment then place",
  "",
  "pop():",
  "  if isEmpty():                 // top == -1",
  '      error "stack underflow!"',
  "  return stackArray[top--]      // take top, decrement",
  "",
  "peek():",
  "  if isEmpty(): return null",
  "  return stackArray[top]        // look, do not remove",
  "",
  "// reverse a string with a stack",
  "for each ch in word:  push(ch)",
  "while not isEmpty():  output += pop()",
];

const st = (cells, top, message, opts = {}) =>
  F({ cells: cells.map((c) => (c ? { ...c } : null)), top }, message, opts);

/* -------------------------------- generators ------------------------------- */

function stepsPush(cells, top, v) {
  const frames = [];
  if (top >= CAPACITY - 1) {
    return [st(cells, top, `top = ${top} = capacity - 1 → isFull() is true. "Stack overflow! cannot push ${v}".`, { codeLine: 2, error: true })];
  }
  frames.push(st(cells, top, `push(${v}) — check isFull(): top = ${top} < ${CAPACITY - 1}, there is room.`, { codeLine: 1 }));
  frames.push(st(cells, top, `Increment top → ${top + 1}.`, { pointers: { topIndex: top + 1 }, codeLine: 3 }));
  const cell = { key: uid(), value: v };
  const next = [...cells.map((c) => (c ? { ...c } : null))];
  next[top + 1] = cell;
  frames.push(st(next, top + 1, `stackArray[${top + 1}] = ${v} — the new element sits on top of everything else.`, {
    highlights: { [cell.key]: "target" },
    pointers: { topIndex: top + 1 },
    codeLine: 3,
  }));
  frames.push(st(next, top + 1, `Push is O(1) — no element ever moves.`));
  return frames;
}

function stepsPop(cells, top) {
  const frames = [];
  if (top < 0) {
    return [st(cells, top, `top = -1 → isEmpty() is true. "Stack underflow!" — there is nothing to pop.`, { codeLine: 7, error: true })];
  }
  const cell = cells[top];
  frames.push(st(cells, top, `pop() — check isEmpty(): top = ${top} ≥ 0, we have elements.`, { codeLine: 6 }));
  frames.push(st(cells, top, `Read stackArray[${top}] = ${cell.value} — this is the most recently pushed value (LIFO).`, {
    highlights: { [cell.key]: "warn" },
    pointers: { topIndex: top },
    codeLine: 8,
  }));
  const next = [...cells.map((c) => (c ? { ...c } : null))];
  next[top] = null;
  frames.push(st(next, top - 1, `Return ${cell.value} and decrement top → ${top - 1}. O(1).`, { aux: { popped: cell.value }, codeLine: 8 }));
  return frames;
}

function stepsPeek(cells, top) {
  if (top < 0) return [st(cells, top, `Stack is empty — peek returns null.`, { codeLine: 12, error: true })];
  const cell = cells[top];
  return [
    st(cells, top, `peek() → stackArray[${top}] = ${cell.value}. The element stays on the stack.`, {
      highlights: { [cell.key]: "target" },
      pointers: { topIndex: top },
      codeLine: 13,
    }),
  ];
}

function stepsDisplay(cells, top) {
  const frames = [];
  frames.push(st(cells, top, `Display — walk from the top down to index 0.`, { aux: { out: [] } }));
  const out = [];
  for (let i = top; i >= 0; i--) {
    out.push(cells[i].value);
    frames.push(st(cells, top, `stackArray[${i}] = ${cells[i].value}`, {
      highlights: { [cells[i].key]: "active" },
      pointers: { walkIndex: i },
      aux: { out: [...out] },
    }));
  }
  frames.push(st(cells, top, `Top → bottom: ${out.join(" · ")}. Bottom of the stack was pushed first.`, { aux: { out } }));
  return frames;
}

function stepsReverse(cells, top, word) {
  const frames = [];
  const chars = word.split("").slice(0, CAPACITY);
  frames.push(st(cells, top, `Reverse "${word}" — push every character first.`, { codeLine: 17, aux: { revOut: "" } }));
  let work = [...cells.map((c) => (c ? { ...c } : null))];
  let workTop = top;
  for (const ch of chars) {
    if (workTop >= CAPACITY - 1) {
      frames.push(st(work, workTop, `Stack is full — only the first ${CAPACITY} characters fit.`, { error: true }));
      break;
    }
    const cell = { key: uid(), value: ch };
    work = [...work];
    work[workTop + 1] = cell;
    workTop++;
    frames.push(st(work, workTop, `push('${ch}') — top = ${workTop}.`, {
      highlights: { [cell.key]: "target" },
      pointers: { topIndex: workTop },
      codeLine: 17,
      aux: { revOut: "" },
    }));
  }
  let out = "";
  for (let i = workTop; i > top && i >= 0; i--) {
    const cell = work[i];
    out += cell.value;
    frames.push(st(work, workTop, `pop() → '${cell.value}'. The last character pushed comes out first.`, {
      highlights: { [cell.key]: "warn" },
      pointers: { topIndex: workTop },
      codeLine: 18,
      aux: { revOut: out },
    }));
    const next = [...work];
    next[workTop] = null;
    work = next;
    workTop--;
    frames.push(st(work, workTop, `Output so far: "${out}"`, { codeLine: 18, aux: { revOut: out } }));
  }
  frames.push(st(cells, top, `Reversed: "${out}". Same stack, opposite order.`, { aux: { revOut: out } }));
  return frames;
}

/* ----------------------------------- view ---------------------------------- */

function StackSlot({ cell, index, isTop, role, walk }) {
  return (
    <div className="relative flex items-center gap-3">
      <span className="w-8 text-right font-mono text-[10px] text-slate-600">{index}</span>
      <motion.div
        layout
        initial={{ opacity: 0, x: 90, scale: 0.7 }}
        animate={{ opacity: role === "danger" ? 0.25 : 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 110, scale: 0.6, transition: { duration: 0.28 } }}
        transition={{ type: "spring", stiffness: 380, damping: 26 }}
        className={`relative flex h-12 w-24 items-center justify-center rounded-lg border font-mono text-sm font-bold ${
          cell
            ? "border-slate-500/40 bg-ink-800/80 text-white"
            : "border-dashed border-slate-600/40 bg-ink-900/30 text-slate-700"
        }`}
      >
        <motion.span
          animate={
            role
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
    </div>
  );
}

const OPS = [
  ["push", "Push", "brand"],
  ["pop", "Pop", "rose"],
  ["peek", "Peek", "amber"],
  ["display", "Display", "mint"],
  ["reverse", "Reverse String", "mint"],
];

const INIT_CHARS = ["A", "U", "O"];

export default function StackPage() {
  const stepper = useStepper();
  const [cells, setCells] = useState(() => {
    const arr = Array(CAPACITY).fill(null);
    INIT_CHARS.forEach((ch, i) => (arr[i] = { key: uid(), value: ch }));
    return arr;
  });
  const [top, setTop] = useState(INIT_CHARS.length - 1);
  const [op, setOp] = useState("push");
  const [value, setValue] = useState("H");
  const [word, setWord] = useState("DSA");

  const frame = stepper.frame;
  const view = frame?.state ?? { cells, top };
  const hl = frame?.highlights ?? {};
  const ptr = frame?.pointers ?? {};
  const aux = frame?.aux ?? {};

  const run = () => {
    const v = (value || "0").slice(0, 3);
    let frames, commit;
    if (op === "push") {
      frames = stepsPush(view.cells, view.top, v);
      if (!frames[frames.length - 1].error) {
        const next = [...view.cells.map((c) => (c ? { ...c } : null))];
        next[view.top + 1] = { key: uid(), value: v };
        commit = [next, view.top + 1];
      }
    } else if (op === "pop") {
      frames = stepsPop(view.cells, view.top);
      if (!frames[frames.length - 1].error) {
        const next = [...view.cells.map((c) => (c ? { ...c } : null))];
        next[view.top] = null;
        commit = [next, view.top - 1];
      }
    } else if (op === "peek") {
      frames = stepsPeek(view.cells, view.top);
    } else if (op === "display") {
      frames = stepsDisplay(view.cells, view.top);
    } else if (op === "reverse") {
      frames = stepsReverse(view.cells, view.top, (word || "DSA").slice(0, CAPACITY));
    }
    if (commit) {
      setCells(commit[0]);
      setTop(commit[1]);
    }
    stepper.run(frames, true);
  };

  const topIdx = ptr.topIndex ?? view.top;

  return (
    <PageShell
      icon={<StackIcon />}
      title="Stack"
      description={
        "LIFO — Last In, First Out (Lecture 5). Like a stack of plates: push adds a plate on top, pop removes the top plate. All operations touch only the top index, which makes every one of them O(1)."
      }
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-xs text-slate-500">push · pop · peek · isEmpty · size</span>
        </>
      }
      codeTitle="Stack — array implementation (Lecture 5)"
      code={CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <>
          <NoteCard title="Overflow & underflow">
            The array implementation has fixed capacity. Pushing when top = capacity-1 overflows; popping when top = -1
            underflows. A linked-list stack never overflows.
          </NoteCard>
          <NoteCard title="Where stacks appear">
            Undo history, function-call stacks, expression evaluation, and reversing anything — try the Reverse String
            demo (Section 5, Example 1).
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
          {(op === "push" || op === "pop") && op === "push" && (
            <Field label="Value">
              <input className={inputCls} value={value} onChange={(e) => setValue(e.target.value)} maxLength={3} />
            </Field>
          )}
          {op === "reverse" && (
            <Field label="Word to reverse">
              <input className={`${inputCls} w-36`} value={word} onChange={(e) => setWord(e.target.value)} maxLength={CAPACITY} />
            </Field>
          )}
          <button
            onClick={run}
            className="rounded-xl bg-gradient-to-r from-mint-300 to-emerald-500 px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-[0_8px_24px_-8px_rgba(52,211,153,0.7)] transition hover:brightness-110 active:scale-95"
          >
            Run “{OPS.find((o) => o[0] === op)[1]}”
          </button>
          <span className="ml-auto font-mono text-xs text-slate-500">
            top = {view.top} · size = {view.top + 1} · capacity = {CAPACITY}
          </span>
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        <div className="flex items-start justify-center gap-10">
          {/* stack column */}
          <div className="relative">
            <AnimatePresence initial={false}>
              {view.cells
                .map((c, i) => ({ c, i }))
                .reverse()
                .map(({ c, i }) => (
                  <div key={i} className="mb-1.5">
                    <StackSlot cell={c} index={i} isTop={i === view.top} role={c ? hl[c.key] : null} />
                  </div>
                ))}
            </AnimatePresence>
            {/* container */}
            <div className="pointer-events-none absolute -inset-x-3 -inset-y-2 rounded-xl border border-slate-600/40" />
          </div>

          {/* top pointer rail */}
          <div className="relative w-24 self-stretch">
            <div className="absolute left-0 top-0 h-full w-px bg-slate-600/40" />
            <motion.div
              layout
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="absolute left-0 flex -translate-x-1/2 items-center gap-1"
              style={{ top: `${((CAPACITY - 1 - topIdx) / CAPACITY) * 100 + 4}%` }}
            >
              <span className="rounded-md bg-mint-400 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-950 shadow-[0_0_16px_rgba(52,211,153,0.6)]">TOP</span>
              <svg width="18" height="12" viewBox="0 0 18 12">
                <path d="M10 0 L10 8 M6.5 5 L10 9 L13.5 5" stroke="#34d399" strokeWidth="2" fill="none" strokeLinecap="round" />
              </svg>
            </motion.div>
            {ptr.walkIndex !== undefined && (
              <motion.span
                layoutId="stack-walk"
                className="absolute left-0 -translate-x-1/2 rounded-md bg-brand-500 px-2 py-0.5 font-mono text-[10px] font-bold text-white"
                style={{ top: `${((CAPACITY - 1 - ptr.walkIndex) / CAPACITY) * 100 + 4}%` }}
              >
                i
              </motion.span>
            )}
          </div>
        </div>

        {(aux.revOut !== undefined || aux.popped !== undefined || aux.out) && (
          <div className="mt-5 border-t border-slate-700/30 pt-3 font-mono text-xs text-slate-400">
            {aux.revOut !== undefined && (
              <p>
                output: <span className="text-mint-300">"{aux.revOut}"</span>
              </p>
            )}
            {aux.popped !== undefined && (
              <p>
                popped: <span className="text-amber-300">{aux.popped}</span>
              </p>
            )}
            {aux.out && (
              <p>
                top → bottom: <span className="text-mint-300">{aux.out.join(" · ")}</span>
              </p>
            )}
          </div>
        )}
      </div>

      <Narration message={frame?.message} error={frame?.error} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function StackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="5" y="15" width="14" height="4" rx="1" />
      <rect x="6.5" y="10" width="11" height="4" rx="1" />
      <rect x="8" y="5" width="8" height="4" rx="1" />
    </svg>
  );
}
