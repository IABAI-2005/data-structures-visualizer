import { motion } from "framer-motion";
import { ease } from "./ui.jsx";

/** shared layout for every visualizer page */
export default function PageShell({ icon, title, description, chips, codeTitle, code, activeLine, notes, children }) {
  return (
    <div className="flex flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-400/30 bg-brand-500/15 text-brand-300">
            {icon}
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{title}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">{chips}</div>
          </div>
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">{description}</p>
      </motion.div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_380px]">
        <div className="flex min-w-0 flex-col gap-4">{children}</div>
        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <CodeCard title={codeTitle} code={code} activeLine={activeLine} />
          {notes}
        </aside>
      </div>
    </div>
  );
}

function CodeCard({ title, code, activeLine }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-600/30 bg-ink-950/80">
      <div className="flex items-center gap-2 border-b border-slate-700/40 bg-ink-900/80 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-mint-300/80" />
        <span className="ml-2 font-mono text-xs text-slate-400">{title}</span>
      </div>
      <pre className="overflow-x-auto p-1.5 font-mono text-[12.5px] leading-6">
        {code.map((line, i) => (
          <div
            key={i}
            className={`flex gap-3 whitespace-pre px-2.5 transition-colors duration-150 ${
              i === activeLine ? "code-line-active text-brand-200" : "text-slate-400"
            }`}
          >
            <span className="w-4 shrink-0 text-right text-slate-600 select-none">{i + 1}</span>
            <span>{line}</span>
          </div>
        ))}
      </pre>
    </div>
  );
}

export function NoteCard({ title, children }) {
  return (
    <div className="glass-soft rounded-2xl p-5">
      <h4 className="mb-2 text-xs font-semibold tracking-wider text-slate-300 uppercase">{title}</h4>
      <div className="text-[13px] leading-relaxed text-slate-400">{children}</div>
    </div>
  );
}
