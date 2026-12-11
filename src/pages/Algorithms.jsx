import { useMemo, useState } from "react";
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
import { useStepper, F } from "../lib/stepper.js";

/* ------------------------------- bubble sort -------------------------------- */

const BUBBLE_CODE = [
  "for pass = 0 to n - 2:",
  "  swapped = false",
  "  for i = 0 to n - 2 - pass:",
  "    if arr[i] > arr[i + 1]:",
  "      swap(arr[i], arr[i + 1])   // O(n\u00B2) total",
  "      swapped = true",
  "  if not swapped: break          // already sorted",
];

function stepsBubble(input) {
  const arr = [...input];
  const n = arr.length;
  const snap = (a, msg, opts = {}) => F({ arr: [...a] }, msg, opts);
  const frames = [snap(arr, `Bubble sort ${n} elements — each pass bubbles the largest value to the end.`, { codeLine: 0, sortedFrom: n })];
  const sortedFrom = n;
  for (let pass = 0; pass < n - 1; pass++) {
    let swapped = false;
    for (let i = 0; i < n - 1 - pass; i++) {
      frames.push(
        snap(arr, `Compare arr[${i}] = ${arr[i]} with arr[${i + 1}] = ${arr[i + 1]}.`, {
          codeLine: 3,
          compare: [i, i + 1],
          sortedFrom: n - pass,
        })
      );
      if (arr[i] > arr[i + 1]) {
        [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
        swapped = true;
        frames.push(
          snap(arr, `${arr[i + 1]} > ${arr[i]} → swap.`, {
            codeLine: 4,
            compare: [i, i + 1],
            swapped: [i, i + 1],
            sortedFrom: n - pass,
          })
        );
      }
    }
    frames.push(
      snap(arr, `Pass ${pass + 1} finished — position ${n - 1 - pass} now holds its final value.`, {
        codeLine: 6,
        sortedFrom: n - pass - 1,
      })
    );
    if (!swapped) {
      frames.push(snap(arr, "No swaps this pass — the array is sorted. Early exit.", { codeLine: 6, sortedFrom: 0 }));
      return frames;
    }
  }
  frames.push(snap(arr, "Sorted in ascending order.", { codeLine: 6, sortedFrom: 0 }));
  return frames;
}

/* ------------------------------ linear search ------------------------------- */

const LINEAR_CODE = [
  "linearSearch(arr, target):",
  "  for i = 0 to n - 1:",
  "    if arr[i] == target:",
  "      return i        // found",
  "  return -1           // not found",
];

function stepsLinear(arr, target) {
  const snap = (msg, opts = {}) => F({ arr: [...arr] }, msg, opts);
  const frames = [snap(`Linear search — check every element one by one for ${target}. O(n).`, { codeLine: 0 })];
  for (let i = 0; i < arr.length; i++) {
    const hit = arr[i] === target;
    frames.push(
      snap(
        hit ? `arr[${i}] = ${target} — found at index ${i} after ${i + 1} comparisons.` : `arr[${i}] = ${arr[i]} ≠ ${target} — move on.`,
        { codeLine: hit ? 3 : 1, probe: i, found: hit }
      )
    );
    if (hit) return frames;
  }
  frames.push(snap(`${target} is not in the array → return -1.`, { codeLine: 4, failed: true }));
  return frames;
}

/* ------------------------------ binary search ------------------------------- */

const BINARY_CODE = [
  "binarySearch(sortedArr, target):   // needs sorted input!",
  "  low = 0, high = n - 1",
  "  while low <= high:",
  "    mid = (low + high) / 2",
  "    if arr[mid] == target: return mid",
  "    if arr[mid] < target: low = mid + 1   // right half",
  "    else:                 high = mid - 1  // left half",
  "  return -1",
];

function stepsBinary(sorted, target) {
  const snap = (msg, opts = {}) => F({ arr: [...sorted] }, msg, opts);
  const frames = [
    snap(`Binary search for ${target} — the array must be sorted first. O(log n): each step halves the range.`, {
      codeLine: 0,
      low: 0,
      high: sorted.length - 1,
    }),
  ];
  let low = 0;
  let high = sorted.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    frames.push(
      snap(`mid = (${low} + ${high}) / 2 = ${mid} → arr[${mid}] = ${sorted[mid]}.`, {
        codeLine: 3,
        low,
        high,
        mid,
      })
    );
    if (sorted[mid] === target) {
      frames.push(
        snap(`arr[${mid}] = ${target} — found at index ${mid} after only ${frames.length - 1} step${frames.length - 1 === 1 ? "" : "s"}!`, {
          codeLine: 4,
          low,
          high,
          mid,
          found: true,
        })
      );
      return frames;
    }
    if (sorted[mid] < target) {
      frames.push(
        snap(`${sorted[mid]} < ${target} → the target must be in the right half. low = mid + 1 = ${mid + 1}.`, {
          codeLine: 5,
          low: mid + 1,
          high,
          mid,
        })
      );
      low = mid + 1;
    } else {
      frames.push(
        snap(`${sorted[mid]} > ${target} → the target must be in the left half. high = mid - 1 = ${mid - 1}.`, {
          codeLine: 6,
          low,
          high: mid - 1,
          mid,
        })
      );
      high = mid - 1;
    }
  }
  frames.push(snap(`low > high — the range is empty. ${target} is not here → return -1.`, { codeLine: 7, failed: true }));
  return frames;
}

/* ----------------------------------- view ----------------------------------- */

const TABS = [
  ["bubble", "Bubble Sort", "brand"],
  ["linear", "Linear Search", "mint"],
  ["binary", "Binary Search", "amber"],
];

const BARS = [29, 10, 37, 5, 22, 14, 33, 8];
const LINEAR_ARR = [24, 7, 41, 13, 7, 30, 19];
const BINARY_ARR = [3, 8, 12, 19, 25, 31, 40, 47, 55, 62];

export default function AlgorithmsPage() {
  const [tab, setTab] = useState("bubble");
  return (
    <div className="flex flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Algorithms</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">
          Sorting and searching from the course calendar. Notice how the two searches differ: linear checks everything
          (O(n)), binary halves the range every step (O(log n)) — but only works on sorted data.
        </p>
      </motion.div>
      <div className="flex flex-wrap gap-2">
        {TABS.map(([id, label, tone]) => (
          <OpButton key={id} active={tab === id} tone={tone} onClick={() => setTab(id)}>
            {label}
          </OpButton>
        ))}
      </div>
      {tab === "bubble" && <BubbleTab />}
      {tab === "linear" && <LinearTab />}
      {tab === "binary" && <BinaryTab />}
    </div>
  );
}

/* --------------------------------- bubble tab ------------------------------- */

function BubbleTab() {
  const stepper = useStepper();
  const [arr, setArr] = useState(BARS);
  const frame = stepper.frame;
  const view = frame?.state?.arr ?? arr;
  const max = useMemo(() => Math.max(...arr), [arr]);

  const run = () => stepper.run(stepsBubble(arr), true);
  const shuffle = () => {
    const next = [...arr].sort(() => Math.random() - 0.5);
    setArr(next);
    stepper.reset();
  };

  return (
    <PageShell
      icon={<SortIcon />}
      title="Bubble Sort — O(n\u00B2)"
      description="Repeatedly walk the array, compare each pair of neighbours and swap when out of order. After pass k, the last k positions are final. Watch the sorted tail grow in green."
      chips={<ComplexityPill label="O(n\u00B2)" />}
      codeTitle="Bubble sort — pseudocode"
      code={BUBBLE_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <NoteCard title="Why quadratic?">
          Two nested loops over n elements → roughly n\u00B2/2 comparisons. For n = 1,000,000 that is ~5×10\u00B9\u00B2 steps
          — the reason merge sort / quick sort (O(n log n)) exist.
        </NoteCard>
      }
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-4">
          <button
            onClick={run}
            className="rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(99,102,241,0.8)] transition hover:brightness-110 active:scale-95"
          >
            Sort
          </button>
          <button
            onClick={shuffle}
            className="rounded-xl border border-slate-600/50 bg-ink-800/60 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-brand-400/60 active:scale-95"
          >
            Shuffle
          </button>
          <span className="ml-auto font-mono text-xs text-slate-500">{arr.length} elements</span>
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        <div className="flex h-56 items-end justify-center gap-1.5 sm:gap-2.5">
          <AnimatePresence initial={false}>
            {view.map((v, i) => {
              const isCompare = frame?.compare?.includes(i);
              const isSwap = frame?.swapped?.includes(i);
              const isSorted = frame?.sortedFrom !== undefined && i >= frame.sortedFrom;
              return (
                <motion.div
                  key={i}
                  layout
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="relative flex w-full max-w-14 flex-col items-center"
                >
                  {isCompare && (
                    <motion.span layoutId="b-i" className="absolute -top-6 rounded bg-brand-500 px-1.5 font-mono text-[10px] font-bold text-white">
                      {frame.swapped ? "swap" : "cmp"}
                    </motion.span>
                  )}
                  <motion.div
                    animate={{
                      height: `${(v / max) * 160 + 20}px`,
                      backgroundColor: isSwap
                        ? "#e879f9"
                        : isCompare
                        ? "#818cf8"
                        : isSorted
                        ? "rgba(52,211,153,0.75)"
                        : "rgba(148,163,184,0.35)",
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 28 }}
                    className="w-full rounded-t-md"
                  />
                  <span className={`mt-1 font-mono text-[10px] ${isSorted ? "text-mint-300" : "text-slate-500"}`}>{v}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      <Narration message={frame?.message} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

/* --------------------------------- linear tab ------------------------------- */

function LinearTab() {
  const stepper = useStepper();
  const [target, setTarget] = useState("30");
  const frame = stepper.frame;
  const view = frame?.state?.arr ?? LINEAR_ARR;
  const t = Number.isNaN(parseInt(target, 10)) ? 0 : parseInt(target, 10);

  const run = () => stepper.run(stepsLinear(LINEAR_ARR, t), true);

  return (
    <PageShell
      icon={<SearchIcon />}
      title="Linear Search — O(n)"
      description="The simplest search: start at index 0 and check every element until you find the target or run out of array. Works on any array — sorted or not."
      chips={<ComplexityPill label="O(n)" />}
      codeTitle="Linear search — pseudocode"
      code={LINEAR_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={<NoteCard title="Best vs worst case">Best case O(1) — the first element matches. Worst case O(n) — the target is last or missing.</NoteCard>}
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="Target">
            <input className={inputCls} type="number" value={target} onChange={(e) => setTarget(e.target.value)} />
          </Field>
          <button
            onClick={run}
            className="rounded-xl bg-gradient-to-r from-mint-300 to-emerald-500 px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-[0_8px_24px_-8px_rgba(52,211,153,0.7)] transition hover:brightness-110 active:scale-95"
          >
            Search
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        <div className="flex min-w-max justify-center gap-2 px-1 py-8">
          <AnimatePresence initial={false}>
            {view.map((v, i) => {
              const probing = frame?.probe === i;
              const found = probing && frame?.found;
              return (
                <motion.div key={i} layout className="relative flex flex-col items-center">
                  {probing && (
                    <motion.span layoutId="l-i" className="absolute -top-7 rounded bg-brand-500 px-1.5 font-mono text-[10px] font-bold text-white">
                      i = {i}
                    </motion.span>
                  )}
                  <motion.div
                    animate={{
                      boxShadow: probing
                        ? found
                          ? "0 0 0 2px rgba(52,211,153,0.95), 0 0 26px rgba(52,211,153,0.6)"
                          : "0 0 0 2px rgba(129,140,248,0.9), 0 0 22px rgba(99,102,241,0.5)"
                        : "0 0 0 0px rgba(0,0,0,0)",
                      scale: probing ? 1.08 : 1,
                    }}
                    className="flex h-14 w-14 items-center justify-center rounded-lg border border-slate-500/40 bg-ink-800/80 font-mono text-sm font-bold text-white"
                  >
                    {v}
                  </motion.div>
                  <span className="mt-1.5 font-mono text-[10px] text-slate-500">{i}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      <Narration message={frame?.message} error={frame?.failed} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

/* --------------------------------- binary tab ------------------------------- */

function BinaryTab() {
  const stepper = useStepper();
  const [target, setTarget] = useState("25");
  const frame = stepper.frame;
  const view = frame?.state?.arr ?? BINARY_ARR;
  const t = Number.isNaN(parseInt(target, 10)) ? 0 : parseInt(target, 10);
  const inRange = (i) =>
    frame?.low === undefined || (i >= frame.low && i <= frame.high);

  const run = () => stepper.run(stepsBinary(BINARY_ARR, t), true);

  return (
    <PageShell
      icon={<SearchIcon />}
      title="Binary Search — O(log n)"
      description="Look at the middle element. Too big? Throw away the right half. Too small? Throw away the left half. Every comparison halves the remaining range — 1,000,000 elements need only ~20 steps."
      chips={<ComplexityPill label="O(log n)" />}
      codeTitle="Binary search — pseudocode"
      code={BINARY_CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={<NoteCard title="The catch">Binary search requires sorted input — sorting first costs O(n log n), so it pays off when you search many times.</NoteCard>}
    >
      <div className="glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="Target">
            <input className={inputCls} type="number" value={target} onChange={(e) => setTarget(e.target.value)} />
          </Field>
          <button
            onClick={run}
            className="rounded-xl bg-gradient-to-r from-amber-300 to-orange-500 px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-[0_8px_24px_-8px_rgba(251,191,36,0.7)] transition hover:brightness-110 active:scale-95"
          >
            Search
          </button>
          <span className="ml-auto font-mono text-xs text-slate-500">sorted · {view.length} elements</span>
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        <div className="flex min-w-max justify-center gap-2 px-1 py-8">
          <AnimatePresence initial={false}>
            {view.map((v, i) => {
              const isMid = frame?.mid === i;
              const isBound = i === frame?.low || i === frame?.high;
              const active = inRange(i);
              return (
                <motion.div key={i} layout className="relative flex flex-col items-center">
                  <div className="absolute -top-7 flex h-6 items-center gap-1">
                    <AnimatePresence>
                      {isMid && (
                        <motion.span layoutId="b-mid" className="rounded bg-amber-glow px-1.5 font-mono text-[10px] font-bold text-ink-950">
                          mid
                        </motion.span>
                      )}
                      {i === frame?.low && (
                        <motion.span layoutId="b-low" className="rounded bg-brand-500 px-1.5 font-mono text-[10px] font-bold text-white">
                          low
                        </motion.span>
                      )}
                      {i === frame?.high && (
                        <motion.span layoutId="b-high" className="rounded bg-flare-400 px-1.5 font-mono text-[10px] font-bold text-white">
                          high
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <motion.div
                    animate={{
                      opacity: active ? 1 : 0.18,
                      boxShadow: isMid
                        ? "0 0 0 2px rgba(251,191,36,0.95), 0 0 26px rgba(251,191,36,0.55)"
                        : "0 0 0 0px rgba(0,0,0,0)",
                      scale: isMid ? 1.1 : 1,
                    }}
                    className={`flex h-14 w-14 items-center justify-center rounded-lg border font-mono text-sm font-bold ${
                      active ? "border-slate-500/40 bg-ink-800/80 text-white" : "border-slate-700/40 bg-ink-900/40 text-slate-600"
                    }`}
                  >
                    {v}
                  </motion.div>
                  <span className="mt-1.5 font-mono text-[10px] text-slate-500">{i}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      <Narration message={frame?.message} error={frame?.failed} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

/* ---------------------------------- icons ----------------------------------- */

function SortIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M5 20V10M10 20V4M15 20v-7M20 20V7" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.5-4.5" />
    </svg>
  );
}
