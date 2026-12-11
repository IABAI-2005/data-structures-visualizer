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

/* ------------------------------ operation tabs ----------------------------- */

const ICON_PATHS = {
  plus: "M12 5v14M5 12h14",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.5-4.5",
  eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6zM12 12h.01",
  chart: "M5 20v-7M10 20V4M15 20v-9M20 20V8",
  sort: "M4 6h16M4 12h10M4 18h6",
  merge: "M4 5h6a6 6 0 0 1 6 6v8M12 16l4 3 4-3M16 5v3",
  first: "M11 6 5 12l6 6M19 6l-6 6 6 6",
  end: "M5 6l6 6-6 6M13 6l6 6-6 6",
  node: "M4 12h6m4 0h6M10 9h4v6h-4z",
  down: "M12 4v14M6 13l6 6 6-6",
  up: "M12 20V6M6 11l6-6 6 6",
  list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  swap: "M7 8h11l-3-3M17 16H6l3 3",
  reverse: "M4 12a8 8 0 1 1 3 6.2M4 12V7m0 5h5",
  arrowIn: "M3 12h12M11 7l5 5-5 5M20 5v14",
  arrowOut: "M21 12H9M13 7l-5 5 5 5M4 5v14",
  home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
};

export function Icon({ name, size = 14, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {ICON_PATHS[name]?.split("M").filter(Boolean).map((d, i) => (
        <path key={i} d={"M" + d} />
      ))}
    </svg>
  );
}

/** container for operation tabs — soft segmented control */
export function OpGroup({ children, className = "" }) {
  return (
    <div className={`flex flex-wrap items-center gap-1 rounded-2xl border border-slate-600/30 bg-ink-950/60 p-1.5 ${className}`}>
      {children}
    </div>
  );
}

export function OpButton({ active, onClick, children, icon, groupId = "op" }) {
  return (
    <button
      onClick={onClick}
      className={`relative rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors duration-200 active:scale-[0.97] ${
        active ? "text-white" : "text-slate-400 hover:text-slate-100 hover:bg-white/5"
      }`}
    >
      {active && (
        <motion.span
          layoutId={`op-pill-${groupId}`}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          className="absolute inset-0 rounded-xl border border-brand-400/50 bg-gradient-to-br from-brand-500/35 via-brand-500/20 to-flare-400/15 shadow-[0_0_22px_rgba(99,102,241,0.4)]"
        />
      )}
      <span className="relative flex items-center gap-2">
        {icon && (
          <motion.span animate={active ? { scale: [1, 1.25, 1] } : {}} transition={{ duration: 0.3 }} className={active ? "text-brand-200" : "text-slate-500"}>
            <Icon name={icon} />
          </motion.span>
        )}
        {children}
      </span>
    </button>
  );
}

/* --------------------------------- run button ------------------------------ */

export function RunButton({ onClick, label = "Run", gradient = "from-brand-500 to-brand-600", glow = "rgba(99,102,241,0.8)", dark = false }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      className={`btn-shimmer relative overflow-hidden rounded-xl bg-gradient-to-r ${gradient} px-6 py-2.5 text-sm font-bold ${
        dark ? "text-ink-950" : "text-white"
      }`}
      style={{ boxShadow: `0 8px 28px -8px ${glow}` }}
    >
      <span className="relative flex items-center gap-2">
        <Icon name="down" size={13} className="rotate-[-90deg]" />
        {label}
      </span>
    </motion.button>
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

export function Narration({ message, error, done }) {
  return (
    <div
      className={`min-h-[52px] overflow-hidden rounded-xl border bg-ink-900/70 px-4 py-3 transition-colors duration-300 ${
        done ? "done-pulse" : "border-slate-600/30"
      }`}
    >
      <motion.p
        key={message ?? "idle"}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className={`flex items-start gap-2 text-sm leading-relaxed ${error ? "text-rose-300" : done ? "text-mint-300" : "text-slate-200"}`}
      >
        {done && <Icon name="down" size={15} className="mt-0.5 shrink-0 rotate-[-45deg]" />}
        {error && <span className="mt-0.5 shrink-0">⚠</span>}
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
  const pct = frames.length ? ((index + 1) / frames.length) * 100 : 0;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <button className={btn} onClick={reset} disabled={disabled || idle} title="Reset">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 4v5h5" />
            </svg>
          </button>
          <motion.button whileTap={{ scale: 0.85 }} className={btn} onClick={prev} disabled={disabled || idle || index === 0} title="Previous step  (←)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15 5v14L6 12l9-7z" />
            </svg>
          </motion.button>
          <motion.button
            onClick={toggle}
            disabled={disabled || idle}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.9 }}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-[0_6px_20px_-4px_rgba(99,102,241,0.6)] transition disabled:opacity-40"
            title={playing ? "Pause  (Space)" : "Play  (Space)"}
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
          </motion.button>
          <motion.button whileTap={{ scale: 0.85 }} className={btn} onClick={next} disabled={disabled || idle || atEnd} title="Next step  (→)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 5v14l9-7-9-7z" />
            </svg>
          </motion.button>
        </div>

        {/* gradient progress bar */}
        <div className="relative flex min-w-[180px] flex-1 items-center">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700/70">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 via-brand-400 to-flare-400"
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(frames.length - 1, 0)}
            value={index}
            onChange={(e) => stepper.seek(+e.target.value)}
            disabled={disabled || idle}
            className="step-range absolute inset-x-0 -top-0.5 w-full cursor-pointer opacity-0 disabled:cursor-default"
            style={{ height: "12px" }}
            aria-label="Seek step"
          />
          <span className="pointer-events-none absolute -top-6 right-0 font-mono text-[10px] text-slate-400">
            {frames.length ? `step ${index + 1} / ${frames.length}` : "no run yet"}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`rounded-lg px-2.5 py-1.5 font-mono text-xs transition-all ${
                speed === s ? "bg-brand-500/25 text-brand-300 shadow-[inset_0_0_0_1px_rgba(129,140,248,0.4)]" : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 text-[10px] text-slate-600">
        <kbd>Space</kbd> play / pause
        <kbd>←</kbd>
        <kbd>→</kbd> step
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
