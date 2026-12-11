import { AnimatePresence, motion } from "framer-motion";

export const ease = [0.22, 1, 0.36, 1];

/* ---------------------------------- panel ---------------------------------- */

export function Panel({ title, subtitle, children, className = "", right = null }) {
  return (
    <div className={`glass rounded-2xl p-5 sm:p-6 ${className}`}>
      {(title || right) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h3 className="text-sm font-semibold tracking-wide text-slate-200 uppercase">{title}</h3>}
            {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

/* ------------------------------- complexity pill --------------------------- */

const complexityColors = {
  "O(1)": "text-mint-300 border-mint-300/40 bg-mint-300/10",
  "O(log n)": "text-brand-300 border-brand-300/40 bg-brand-300/10",
  "O(n)": "text-amber-300 border-amber-300/40 bg-amber-300/10",
  "O(n log n)": "text-flare-300 border-flare-300/40 bg-flare-300/10",
  "O(n\u00B2)": "text-rose-300 border-rose-300/40 bg-rose-300/10",
};

export function ComplexityPill({ label }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
        complexityColors[label] ?? "text-slate-300 border-slate-500/40 bg-slate-500/10"
      }`}
    >
      {label}
    </span>
  );
}

/* ------------------------------ operation button --------------------------- */

export function OpButton({ active, onClick, children, tone = "brand" }) {
  const tones = {
    brand: "hover:border-brand-400/70 hover:text-brand-300",
    mint: "hover:border-mint-300/70 hover:text-mint-300",
    rose: "hover:border-rose-400/70 hover:text-rose-300",
    amber: "hover:border-amber-300/70 hover:text-amber-200",
  };
  return (
    <button
      onClick={onClick}
      className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition-all duration-200 active:scale-95 ${
        active
          ? "border-brand-400 bg-brand-500/20 text-brand-300 shadow-[0_0_18px_rgba(99,102,241,0.35)]"
          : `border-slate-600/50 bg-ink-800/60 text-slate-300 ${tones[tone]}`
      }`}
    >
      {children}
    </button>
  );
}

/* --------------------------------- inputs ---------------------------------- */

export function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "w-24 rounded-lg border border-slate-600/50 bg-ink-900/80 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-500/30";

/* ------------------------------ narration box ------------------------------ */

export function Narration({ message, error }) {
  return (
    <div className="min-h-[52px] overflow-hidden rounded-xl border border-slate-600/30 bg-ink-900/70 px-4 py-3">
      <motion.p
        key={message ?? "idle"}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className={`text-sm leading-relaxed ${error ? "text-rose-300" : "text-slate-200"}`}
      >
        {message || "Pick an operation above, then press Play to watch the algorithm run step by step."}
      </motion.p>
    </div>
  );
}

/* -------------------------------- code panel ------------------------------- */

export function CodePanel({ title, lines, activeLine }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-600/30 bg-ink-950/80">
      <div className="flex items-center gap-2 border-b border-slate-700/40 bg-ink-900/80 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-mint-300/80" />
        <span className="ml-2 font-mono text-xs text-slate-400">{title}</span>
      </div>
      <pre className="overflow-x-auto p-1 font-mono text-[12.5px] leading-6">
        {lines.map((line, i) => (
          <div
            key={i}
            className={`flex gap-3 whitespace-pre px-3 transition-colors duration-150 ${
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

/* --------------------------------- controls -------------------------------- */

export function Controls({ stepper, disabled }) {
  const { playing, toggle, next, prev, reset, speed, setSpeed, index, frames, idle, atEnd } = stepper;
  const btn =
    "flex h-9 w-9 items-center justify-center rounded-lg border border-slate-600/50 bg-ink-800/70 text-slate-300 transition hover:border-brand-400/70 hover:text-brand-300 active:scale-90 disabled:opacity-40 disabled:hover:border-slate-600/50 disabled:hover:text-slate-300";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <button className={btn} onClick={reset} disabled={disabled || idle} title="Reset">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
        </button>
        <button className={btn} onClick={prev} disabled={disabled || idle || index === 0} title="Previous step">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15 5v14L6 12l9-7z" />
          </svg>
        </button>
        <button
          onClick={toggle}
          disabled={disabled || idle}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-[0_6px_20px_-4px_rgba(99,102,241,0.6)] transition hover:brightness-110 active:scale-90 disabled:opacity-40"
          title={playing ? "Pause" : "Play"}
        >
          {playing ? (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
            </svg>
          ) : (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 4.5v15l13-7.5-13-7.5z" />
            </svg>
          )}
        </button>
        <button className={btn} onClick={next} disabled={disabled || idle || atEnd} title="Next step">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9 5v14l9-7-9-7z" />
          </svg>
        </button>
      </div>

      <div className="flex min-w-[180px] flex-1 items-center gap-3">
        <input
          type="range"
          min={0}
          max={Math.max(frames.length - 1, 0)}
          value={index}
          onChange={(e) => stepper.seek(+e.target.value)}
          disabled={disabled || idle}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-brand-400 disabled:opacity-40"
        />
        <span className="shrink-0 font-mono text-xs text-slate-400">
          {frames.length ? index + 1 : 0}/{frames.length}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-slate-500">speed</span>
        {[0.5, 1, 2].map((s) => (
          <button
            key={s}
            onClick={() => setSpeed(s)}
            className={`rounded-md px-2 py-1 font-mono text-xs transition ${
              speed === s ? "bg-brand-500/25 text-brand-300" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            {s}x
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------- value chips ------------------------------- */

export function PointerBadge({ children, tone = "brand", className = "" }) {
  const tones = {
    brand: "bg-brand-500 text-white shadow-[0_0_16px_rgba(99,102,241,0.7)]",
    mint: "bg-mint-400 text-ink-950 shadow-[0_0_16px_rgba(52,211,153,0.6)]",
    rose: "bg-rose-400 text-ink-950 shadow-[0_0_16px_rgba(248,113,113,0.6)]",
    amber: "bg-amber-glow text-ink-950 shadow-[0_0_16px_rgba(251,191,36,0.6)]",
    slate: "bg-slate-500 text-white",
  };
  return (
    <span className={`pointer-events-none rounded-md px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider uppercase ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function EmptyHint({ children }) {
  return (
    <div className="flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-slate-600/40 text-sm text-slate-500">
      {children}
    </div>
  );
}
