import { motion } from "framer-motion";
import { ease } from "../components/ui.jsx";

const HERO_CARDS = [
  {
    id: "array",
    title: "Array",
    desc: "Contiguous memory · insert · delete · search · sort · merge",
    accent: "from-sky-400 to-indigo-500",
    icon: (
      <div className="flex gap-1">
        {[5, 12, 8].map((v, i) => (
          <motion.span
            key={i}
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.25 }}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-white/10 font-mono text-xs text-white"
          >
            {v}
          </motion.span>
        ))}
      </div>
    ),
  },
  {
    id: "singly",
    title: "Singly Linked List",
    desc: "Nodes & pointers · insert first/end/after · delete by value",
    accent: "from-brand-400 to-flare-400",
    icon: (
      <div className="flex items-center gap-0.5">
        {[0, 1].map((i) => (
          <span key={i} className="flex items-center gap-0.5">
            <span className="flex h-8 w-9 items-center justify-center rounded-md bg-white/10 font-mono text-xs text-white">
              {10 + i * 10}
            </span>
            <motion.span
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.4 }}
              className="text-white/70"
            >
              →
            </motion.span>
          </span>
        ))}
        <span className="font-mono text-[10px] text-white/50">null</span>
      </div>
    ),
  },
  {
    id: "doubly",
    title: "Doubly Linked List",
    desc: "prev ⇄ next · insertFirst · append · insert at position",
    accent: "from-flare-400 to-rose-400",
    icon: (
      <div className="flex items-center gap-1 font-mono text-[10px] text-white/70">
        <span className="flex h-8 w-10 items-center justify-center rounded-md bg-white/10 text-xs text-white">10</span>
        <span>⇄</span>
        <span className="flex h-8 w-10 items-center justify-center rounded-md bg-white/10 text-xs text-white">20</span>
      </div>
    ),
  },
  {
    id: "stack",
    title: "Stack",
    desc: "LIFO · push · pop · peek · overflow & underflow",
    accent: "from-mint-300 to-emerald-500",
    icon: (
      <div className="flex flex-col-reverse gap-0.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: (2 - i) * 0.3 }}
            className="flex h-4 w-12 items-center justify-center rounded-sm bg-white/10 font-mono text-[9px] text-white"
          >
            {["3", "7", "9"][i]}
          </motion.span>
        ))}
      </div>
    ),
  },
  {
    id: "queue",
    title: "Queue",
    desc: "FIFO · enqueue · dequeue · front & rear · merge queues",
    accent: "from-amber-300 to-orange-500",
    icon: (
      <div className="flex gap-1">
        {["A", "B", "C"].map((v, i) => (
          <motion.span
            key={v}
            animate={{ x: [0, 3, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.3 }}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-white/10 font-mono text-xs text-white"
          >
            {v}
          </motion.span>
        ))}
      </div>
    ),
  },
  {
    id: "algorithms",
    title: "Algorithms",
    desc: "Bubble sort · linear & binary search · reverse with a stack",
    accent: "from-cyan-400 to-brand-500",
    icon: (
      <div className="flex items-end gap-1">
        {[10, 22, 16, 28].map((h, i) => (
          <motion.span
            key={i}
            animate={{ scaleY: [1, 1.15, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.2 }}
            style={{ height: h }}
            className="w-2.5 origin-bottom rounded-sm bg-white/20"
          />
        ))}
      </div>
    ),
  },
];

const BIG_O = [
  { name: "O(1)", label: "Constant", note: "Array access by index · push/pop on a stack", tone: "bg-mint-400" },
  { name: "O(log n)", label: "Logarithmic", note: "Binary search — the input is halved every step", tone: "bg-brand-400" },
  { name: "O(n)", label: "Linear", note: "Traversing a linked list · linear search", tone: "bg-amber-300" },
  { name: "O(n log n)", label: "Linearithmic", note: "Merge sort, quick sort", tone: "bg-flare-400" },
  { name: "O(n\u00B2)", label: "Quadratic", note: "Bubble sort — nested loops over the input", tone: "bg-rose-400" },
];

export default function Home({ go }) {
  return (
    <div className="flex flex-col gap-14">
      {/* ambient drifting blobs */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] overflow-hidden">
        <div className="blob absolute -top-20 left-[8%] h-72 w-72 rounded-full bg-brand-500/20" />
        <div className="blob absolute top-24 right-[12%] h-64 w-64 rounded-full bg-flare-400/15" style={{ animationDelay: "-5s" }} />
        <div className="blob absolute top-64 left-[45%] h-56 w-56 rounded-full bg-mint-300/10" style={{ animationDelay: "-9s" }} />
      </div>

      {/* hero */}
      <section className="relative overflow-hidden pt-6 text-center sm:pt-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease }}
          className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-4 py-1.5 font-mono text-xs text-brand-300"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-400" />
          CSC313 · Data Structures — interactive edition
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease, delay: 0.08 }}
          className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-6xl"
        >
          See how data structures{" "}
          <span className="bg-gradient-to-r from-brand-300 via-flare-300 to-mint-300 bg-clip-text text-transparent">
            actually think
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease, delay: 0.16 }}
          className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg"
        >
          Every algorithm from the course — arrays, linked lists, stacks and queues — running live in your browser.
          Choose an operation like <span className="font-mono text-slate-300">delete</span> or{" "}
          <span className="font-mono text-slate-300">insert</span>, press play, and watch each pointer move with a
          step-by-step explanation.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease, delay: 0.24 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            onClick={() => go("singly")}
            className="rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(99,102,241,0.7)] transition hover:brightness-110 active:scale-95"
          >
            Start with Linked Lists →
          </button>
          <button
            onClick={() => go("algorithms")}
            className="rounded-xl border border-slate-600/60 bg-ink-800/60 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-brand-400/60 hover:text-brand-300 active:scale-95"
          >
            Explore algorithms
          </button>
        </motion.div>
      </section>

      {/* cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {HERO_CARDS.map((c, i) => (
          <motion.button
            key={c.id}
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, ease, delay: i * 0.06 }}
            whileHover={{
              y: -8,
              rotateX: 5,
              rotateY: -5,
              scale: 1.02,
              transition: { type: "spring", stiffness: 300, damping: 20 },
            }}
            style={{ transformPerspective: 900 }}
            onClick={() => go(c.id)}
            className="glass group relative overflow-hidden rounded-2xl p-6 text-left"
          >
            <div
              className={`absolute -top-16 -right-16 h-40 w-40 rounded-full bg-gradient-to-br ${c.accent} opacity-[0.13] blur-2xl transition-opacity duration-300 group-hover:opacity-40 group-hover:scale-125`}
            />
            <motion.div
              className="mb-4 flex h-12 items-center"
              whileHover={{ scale: 1.1 }}
              transition={{ type: "spring", stiffness: 350, damping: 15 }}
            >
              {c.icon}
            </motion.div>
            <h3 className="text-lg font-bold text-white transition-colors group-hover:text-brand-200">{c.title}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">{c.desc}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-300 opacity-0 transition-all duration-300 group-hover:gap-2.5 group-hover:opacity-100">
              Open visualizer
              <motion.span animate={{ x: [0, 4, 0] }} transition={{ duration: 1, repeat: Infinity }}>→</motion.span>
            </span>
          </motion.button>
        ))}
      </section>

      {/* big-O section */}
      <section>
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Time complexity, at a glance</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">
            From Lecture 4 — Big-O focuses on the worst case: how the running time grows as the input scales up.
          </p>
        </div>
        <div className="glass overflow-hidden rounded-2xl">
          {BIG_O.map((row, i) => (
            <motion.div
              key={row.name}
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, ease, delay: i * 0.07 }}
              className="flex items-center gap-4 border-b border-slate-700/30 px-5 py-4 last:border-0 sm:gap-6 sm:px-7"
            >
              <span className={`h-8 w-1.5 shrink-0 rounded-full ${row.tone}`} />
              <span className="w-24 shrink-0 font-mono text-sm font-bold text-white sm:w-28">{row.name}</span>
              <span className="hidden w-28 shrink-0 text-xs font-semibold tracking-wide text-slate-400 uppercase sm:block">
                {row.label}
              </span>
              <span className="text-xs text-slate-400 sm:text-sm">{row.note}</span>
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: [0.25, 0.6, 0.4, 0.2, 0.12][i] }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease, delay: 0.3 + i * 0.08 }}
                style={{ transformOrigin: "left" }}
                className={`ml-auto hidden h-2.5 rounded-full sm:block ${row.tone} opacity-60`}
              />
            </motion.div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { n: "01", t: "Pick a structure", d: "Array, singly or doubly linked list, stack, queue — all implemented from the course slides." },
          { n: "02", t: "Choose an operation", d: "Insert, delete, search, sort… the same operations defined in Lecture 2." },
          { n: "03", t: "Watch it run", d: "Every pointer move and comparison becomes an animated step with plain-language narration." },
        ].map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease, delay: i * 0.1 }}
            className="glass-soft rounded-2xl p-6"
          >
            <span className="font-mono text-sm font-bold text-brand-400">{s.n}</span>
            <h3 className="mt-2 font-bold text-white">{s.t}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">{s.d}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
