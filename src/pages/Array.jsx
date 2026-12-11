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
  ease,
} from "../components/ui.jsx";
import { useStepper, uid, F } from "../lib/stepper.js";

const CAPACITY = 9;
const BASE_ADDR = 0x1a40;

const CODE = [
  "// insert at position p  —  shift right first",
  "for (i = size - 1; i >= p; i--)",
  "    arr[i+1] = arr[i]        // shift right",
  "arr[p] = value;              // place new element",
  "size++",
  "",
  "// delete at position p",
  "removed = arr[p]",
  "for (i = p; i < size - 1; i++)",
  "    arr[i] = arr[i+1]        // shift left",
  "size--",
];

/* ------------------------------ frame builders ------------------------------ */

function snap(values, size, message, { highlights = {}, pointers = {}, aux = {}, codeLine = -1, error = false } = {}) {
  return F(
    { cells: values.map((v) => (v ? { ...v } : null)), size },
    message,
    { highlights, pointers, aux, codeLine, error }
  );
}

const mk = (n) => ({ key: uid(), value: n });

function stepsInsert(values, size, p, value) {
  const frames = [];
  if (p < 0 || p > size) {
    return [snap(values, size, `Position ${p} is out of bounds — valid positions are 0..${size}.`, { error: true })];
  }
  if (size >= CAPACITY) {
    return [
      snap(values, size, `The array is full (capacity = ${CAPACITY}). An array is static — memory is reserved up front, so no more elements fit.`, {
        error: true,
      }),
    ];
  }
  frames.push(snap(values, size, `Insert ${value} at index ${p}. Bounds check passes (0..${size}).`, { codeLine: 0 }));

  const work = values.map((v) => (v ? { ...v } : null));
  for (let i = size - 1; i >= p; i--) {
    const moving = work[i];
    work[i + 1] = moving;
    work[i] = null;
    frames.push(
      snap(work, size, `Shift arr[${i}] → arr[${i + 1}] to open a free slot at index ${p}.`, {
        highlights: { [moving.key]: "active" },
        pointers: { shiftTo: i + 1 },
        aux: { shiftedTo: i + 1 },
        codeLine: 1,
      })
    );
  }
  const fresh = mk(value);
  work[p] = fresh;
  frames.push(
    snap(work, size + 1, `Place the new element ${value} at index ${p}.`, {
      highlights: { [fresh.key]: "target" },
      pointers: { insertAt: p },
      aux: { inserted: p },
      codeLine: 3,
    })
  );
  frames.push(
    snap(work, size + 1, `size becomes ${size + 1}. Insertion costs O(n) — every element after p had to move.`, {
      highlights: { [fresh.key]: "target" },
      codeLine: 4,
    })
  );
  return frames;
}

function stepsDelete(values, size, p) {
  const frames = [];
  if (p < 0 || p >= size) {
    return [snap(values, size, `Position ${p} is out of bounds — valid positions are 0..${size - 1}.`, { error: true })];
  }
  const target = values[p];
  frames.push(
    snap(values, size, `Delete the element at index ${p} (value ${target.value}).`, {
      highlights: { [target.key]: "warn" },
      pointers: { deleteAt: p },
      codeLine: 6,
    })
  );
  frames.push(
    snap(values, size, `Remove ${target.value}. Everything after it must shift left to keep the memory contiguous.`, {
      highlights: { [target.key]: "danger" },
      codeLine: 7,
    })
  );

  const work = values.map((v) => (v ? { ...v } : null));
  for (let i = p; i < size - 1; i++) {
    const moving = work[i + 1];
    work[i] = moving;
    work[i + 1] = null;
    frames.push(
      snap(work, size, `Shift arr[${i + 1}] → arr[${i}].`, {
        highlights: { [moving.key]: "active" },
        pointers: { shiftTo: i },
        aux: { shiftedTo: i },
        codeLine: 8,
      })
    );
  }
  frames.push(snap(work, size - 1, `size becomes ${size - 1}. Deletion costs O(n) for the same reason as insertion.`, { codeLine: 9 }));
  return frames;
}

function stepsSearch(values, size, value) {
  const frames = [];
  frames.push(snap(values, size, `Linear search — scan from index 0 looking for ${value}.`, { codeLine: 0 }));
  for (let i = 0; i < size; i++) {
    const c = values[i];
    const hit = c.value === value;
    frames.push(
      snap(
        values,
        size,
        hit
          ? `arr[${i}] = ${c.value} — found it! Succeeded after ${i + 1} comparison${i ? "s" : ""}.`
          : `arr[${i}] = ${c.value} ≠ ${value} — keep scanning.`,
        {
          highlights: { [c.key]: hit ? "target" : "active" },
          pointers: { probe: i },
          aux: { probe: i },
          codeLine: 0,
        }
      )
    );
    if (hit) return frames;
  }
  return [
    ...frames,
    snap(values, size, `Reached the end without finding ${value} — search failed. Worst case O(n).`, { error: true }),
  ];
}

function stepsTraverse(values, size) {
  const frames = [];
  frames.push(snap(values, size, `Traversal — visit every element from index 0 to ${size - 1}.`, { aux: { runningSum: 0 } }));
  let sum = 0;
  for (let i = 0; i < size; i++) {
    sum += values[i].value;
    frames.push(
      snap(values, size, `Visiting arr[${i}] = ${values[i].value}. Running total = ${sum}.`, {
        highlights: { [values[i].key]: "active" },
        pointers: { probe: i },
        aux: { runningSum: sum },
      })
    );
  }
  frames.push(snap(values, size, `Traversal complete — visited all ${size} elements, total = ${sum}. O(n).`));
  return frames;
}

function stepsStats(values, size, mode) {
  const frames = [];
  const label = mode === "max" ? "Maximum" : mode === "min" ? "Minimum" : "Sum";
  let best = values[0].value;
  let bestIdx = 0;
  frames.push(
    snap(values, size, `${label} — assume the first element (${best}) holds the answer, then scan the rest.`, {
      highlights: { [values[0].key]: "active" },
      aux: { best, bestIdx: 0 },
    })
  );
  for (let i = 1; i < size; i++) {
    const v = values[i].value;
    const better = mode === "max" ? v > best : mode === "min" ? v < best : true;
    if (better) {
      best = mode === "sum" ? best + v : v;
      bestIdx = mode === "sum" ? bestIdx : i;
    }
    frames.push(
      snap(
        values,
        size,
        better
          ? mode === "sum"
            ? `Add arr[${i}] = ${v} → running sum = ${best}.`
            : `arr[${i}] = ${v} is ${mode === "max" ? "greater" : "smaller"} than the current best → new ${label.toLowerCase()} = ${v}.`
          : `arr[${i}] = ${v} does not beat the current ${label.toLowerCase()} (${best}).`,
        {
          highlights: better ? { [values[i].key]: "target" } : { [values[i].key]: "active" },
          pointers: { probe: i },
          aux: { best, bestIdx },
        }
      )
    );
  }
  frames.push(
    snap(
      values,
      size,
      `${label} = ${best}${mode !== "sum" ? ` at index ${bestIdx}` : ""}. Single pass, O(n).`,
      { highlights: mode !== "sum" ? { [values[bestIdx].key]: "target" } : {}, aux: { best, bestIdx } }
    )
  );
  return frames;
}

function stepsBubble(values, size) {
  const frames = [];
  const work = values.map((v) => ({ ...v }));
  const sorted = new Set();
  frames.push(
    snap(work, size, "Bubble sort — compare neighbours, swap when out of order; the big values bubble to the end. O(n\u00B2).", {
      aux: { sorted: [] },
    })
  );
  for (let pass = 0; pass < size - 1; pass++) {
    let swapped = false;
    for (let i = 0; i < size - 1 - pass; i++) {
      const a = work[i].value;
      const b = work[i + 1].value;
      frames.push(
        snap(work, size, `Compare arr[${i}]=${a} with arr[${i + 1}]=${b}.`, {
          highlights: { [work[i].key]: "active", [work[i + 1].key]: "active" },
          pointers: { compare: i },
          aux: { sorted: [...sorted] },
        })
      );
      if (a > b) {
        [work[i], work[i + 1]] = [work[i + 1], work[i]];
        swapped = true;
        frames.push(
          snap(work, size, `${a} > ${b} → swap them.`, {
            highlights: { [work[i].key]: "target", [work[i + 1].key]: "target" },
            pointers: { swap: i },
            aux: { sorted: [...sorted], swapped: i },
          })
        );
      }
    }
    sorted.add(size - 1 - pass);
    frames.push(
      snap(work, size, `End of pass ${pass + 1} — the largest remaining value bubbled into its final place.`, {
        aux: { sorted: [...sorted] },
      })
    );
    if (!swapped) {
      frames.push(
        snap(work, size, "No swaps in this pass — already sorted, exit early.", {
          aux: { sorted: [...Array(size).keys()] },
        })
      );
      break;
    }
  }
  frames.push(snap(work, size, "Array sorted in ascending order.", { aux: { sorted: [...Array(size).keys()] } }));
  return frames;
}

function stepsMerge(values, size) {
  const second = [7, 1, 9].map(mk);
  const frames = [];
  frames.push(
    snap(values, size, `Merging joins two arrays into one — we merge with a second array [7, 1, 9].`, {
      aux: { merging: true, second },
    })
  );
  const work = Array.from({ length: CAPACITY }, () => null);
  const all = [...values.slice(0, size).map((v) => ({ ...v })), ...second];
  all.forEach((cell, idx) => {
    const copy = { key: uid(), value: cell.value };
    work[idx] = copy;
    frames.push(
      snap(work, idx + 1, `Copy ${cell.value} into the merged array at index ${idx}.`, {
        highlights: { [copy.key]: "target" },
        pointers: { mergeWrite: idx },
        aux: { merging: true, second },
      })
    );
  });
  frames.push(snap(work, all.length, `Merge complete — ${all.length} elements. Two linear scans, O(n + m).`));
  return frames;
}

/* ---------------------------------- page ----------------------------------- */

const INIT = [12, 5, 27, 9, 34];
const OPS = [
  ["insert", "Insert", "brand"],
  ["delete", "Delete", "rose"],
  ["search", "Search", "mint"],
  ["traverse", "Traverse", "brand"],
  ["stats", "Max / Min / Sum", "amber"],
  ["sort", "Bubble Sort", "brand"],
  ["merge", "Merge", "mint"],
];

export default function ArrayPage() {
  const stepper = useStepper();
  const [values, setValues] = useState(() => INIT.map(mk));
  const [size, setSize] = useState(INIT.length);
  const [op, setOp] = useState("insert");
  const [value, setValue] = useState("42");
  const [pos, setPos] = useState("2");
  const [stat, setStat] = useState("max");

  const frame = stepper.frame;
  const view = frame?.state ?? { cells: values, size };
  const aux = frame?.aux ?? {};
  const hl = frame?.highlights ?? {};
  const ptr = frame?.pointers ?? {};

  const run = () => {
    const v = Number.isNaN(parseInt(value, 10)) ? 0 : parseInt(value, 10);
    const p = Number.isNaN(parseInt(pos, 10)) ? 0 : parseInt(pos, 10);
    let frames, commit;

    if (op === "insert") {
      frames = stepsInsert(values, size, p, v);
      if (!frames[frames.length - 1].error) {
        const work = values.map((x) => (x ? { ...x } : null));
        for (let i = size - 1; i >= p; i--) { work[i + 1] = work[i]; work[i] = null; }
        work[p] = mk(v);
        commit = [work, size + 1];
      }
    } else if (op === "delete") {
      frames = stepsDelete(values, size, p);
      if (!frames[frames.length - 1].error) {
        const work = values.map((x) => (x ? { ...x } : null));
        for (let i = p; i < size - 1; i++) { work[i] = work[i + 1]; work[i + 1] = null; }
        commit = [work, size - 1];
      }
    } else if (op === "search") {
      frames = stepsSearch(values, size, v);
    } else if (op === "traverse") {
      frames = stepsTraverse(values, size);
    } else if (op === "stats") {
      frames = stepsStats(values, size, stat);
    } else if (op === "sort") {
      frames = stepsBubble(values, size);
      commit = [[...values].sort((a, b) => a.value - b.value).map((x) => ({ ...x })), size];
    } else if (op === "merge") {
      frames = stepsMerge(values, size);
      const merged = [...values.slice(0, size).map((x) => ({ ...x })), ...[7, 1, 9].map(mk)];
      commit = [[...merged, ...Array.from({ length: CAPACITY - merged.length }, () => null)], merged.length];
    }

    if (commit) {
      setValues(commit[0]);
      setSize(commit[1]);
    }
    stepper.run(frames, true);
  };

  const showValueInput = ["insert", "search"].includes(op);
  const showPosInput = ["insert", "delete"].includes(op);

  return (
    <PageShell
      icon={<ArrayIcon />}
      title="Array"
      description={
        "A fixed-size, contiguous block of memory (Lecture 3). Every element lives right next to the previous one, so access by index is instant — but inserting or deleting in the middle means shifting everything after it."
      }
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-xs text-slate-500">access by index</span>
          <ComplexityPill label="O(n)" />
          <span className="text-xs text-slate-500">insert / delete / search</span>
        </>
      }
      codeTitle="Array operations — pseudocode (Lecture 3)"
      code={CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <>
          <NoteCard title="Static vs dynamic">
            An array reserves all of its memory up front (<b>static</b>). When it is full, you cannot add more — try
            inserting into a full array to see the error. Linked lists grow on demand (<b>dynamic</b>).
          </NoteCard>
          <NoteCard title="Memory layout">
            Address of arr[i] = base + i × element size. That formula is what makes random access O(1).
          </NoteCard>
        </>
      }
    >
      {/* operations toolbar */}
      <div className="glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {OPS.map(([id, label, tone]) => (
            <OpButton key={id} active={op === id} tone={tone} onClick={() => setOp(id)}>
              {label}
            </OpButton>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-4">
          {showValueInput && (
            <Field label="Value">
              <input className={inputCls} type="number" value={value} onChange={(e) => setValue(e.target.value)} />
            </Field>
          )}
          {showPosInput && (
            <Field label="Position">
              <input className={inputCls} type="number" value={pos} onChange={(e) => setPos(e.target.value)} />
            </Field>
          )}
          {op === "stats" && (
            <Field label="Statistic">
              <select
                className={`${inputCls} w-28`}
                value={stat}
                onChange={(e) => setStat(e.target.value)}
              >
                <option value="max">Max</option>
                <option value="min">Min</option>
                <option value="sum">Sum</option>
              </select>
            </Field>
          )}
          <button
            onClick={run}
            className="rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(99,102,241,0.8)] transition hover:brightness-110 active:scale-95"
          >
            Run “{OPS.find((o) => o[0] === op)[1]}”
          </button>
          <span className="ml-auto font-mono text-xs text-slate-500">
            size = {view.size} · capacity = {CAPACITY}
          </span>
        </div>
      </div>

      {/* canvas */}
      <div className="glass rounded-2xl p-4 sm:p-6">
        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max items-stretch gap-2 px-1 py-6">
            <AnimatePresence initial={false}>
              {view.cells.map((cell, i) => {
                const role = hl[cell?.key ?? ""];
                const empty = cell === null;
                return (
                  <motion.div
                    key={cell?.key ?? `ghost-${i}`}
                    layout
                    initial={{ opacity: 0, scale: 0.5, y: -28 }}
                    animate={{
                      opacity: role === "danger" ? 0.25 : 1,
                      scale: 1,
                      y: 0,
                      transition: { type: "spring", stiffness: 420, damping: 30 },
                    }}
                    exit={{ opacity: 0, scale: 0.4, y: 30, transition: { duration: 0.22 } }}
                    className="relative flex flex-col items-center"
                  >
                    {/* pointer chips above */}
                    <div className="absolute -top-6 flex h-5 items-center gap-1">
                      <AnimatePresence>
                        {(ptr.probe === i || ptr.shiftTo === i || ptr.insertAt === i || ptr.deleteAt === i || ptr.compare === i || ptr.swap === i || ptr.mergeWrite === i) && (
                          <motion.span
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded bg-brand-500 px-1.5 font-mono text-[10px] font-bold text-white"
                          >
                            {ptr.probe === i ? "i" : ptr.compare === i ? "i,i+1" : ptr.swap === i ? "swap" : ptr.insertAt === i ? "new" : ptr.deleteAt === i ? "del" : ptr.mergeWrite === i ? "write" : "→"}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>

                    <motion.div
                      animate={
                        role
                          ? {
                              boxShadow:
                                role === "target"
                                  ? "0 0 0 2px rgba(52,211,153,0.9), 0 0 22px rgba(52,211,153,0.5)"
                                  : role === "danger"
                                  ? "0 0 0 2px rgba(248,113,113,0.9), 0 0 22px rgba(248,113,113,0.5)"
                                  : role === "warn"
                                  ? "0 0 0 2px rgba(251,191,36,0.9), 0 0 22px rgba(251,191,36,0.45)"
                                  : "0 0 0 2px rgba(129,140,248,0.9), 0 0 22px rgba(99,102,241,0.55)",
                            }
                          : { boxShadow: "0 0 0 0px rgba(0,0,0,0)" }
                      }
                      transition={{ duration: 0.2 }}
                      className={`flex h-14 w-14 items-center justify-center rounded-lg border font-mono text-sm font-bold sm:h-16 sm:w-16 ${
                        empty
                          ? "border-dashed border-slate-600/50 bg-ink-900/40 text-slate-600"
                          : aux.sorted?.includes(i)
                          ? "border-mint-300/40 bg-mint-400/10 text-mint-300"
                          : "border-slate-500/40 bg-ink-800/80 text-slate-100"
                      } ${aux.swapped === i ? "bg-flare-400/25" : ""}`}
                    >
                      {empty ? "·" : cell.value}
                    </motion.div>

                    <span className="mt-1.5 font-mono text-[10px] text-slate-500">{i}</span>
                    <span className="font-mono text-[8.5px] text-slate-700">
                      {empty ? "—" : "0x" + (BASE_ADDR + i * 4).toString(16).toUpperCase()}
                    </span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* aux readouts */}
        <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-700/30 pt-3 font-mono text-xs text-slate-400">
          {aux.runningSum !== undefined && <span>sum = <span className="text-mint-300">{aux.runningSum}</span></span>}
          {aux.best !== undefined && (
            <span>
              {op === "stats" ? stat : "best"} = <span className="text-mint-300">{aux.best}</span>
            </span>
          )}
          {aux.second && (
            <span className="flex items-center gap-2">
              second array:
              <span className="flex gap-1">
                {aux.second.map((c) => (
                  <span key={c.key} className="rounded bg-ink-800 px-1.5 py-0.5 text-slate-200">{c.value}</span>
                ))}
              </span>
            </span>
          )}
        </div>
      </div>

      <Narration message={frame?.message} error={frame?.error} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function ArrayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="9" width="4" height="6" rx="1" />
      <rect x="10" y="9" width="4" height="6" rx="1" />
      <rect x="17" y="9" width="4" height="6" rx="1" />
    </svg>
  );
}
