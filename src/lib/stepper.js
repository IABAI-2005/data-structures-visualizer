import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Step engine: every algorithm produces an array of "frames".
 * A frame is a full snapshot of the structure plus narration,
 * highlight roles and the pseudocode line being executed.
 *
 * The player walks the frames forward/backward at a configurable speed.
 */
export function useStepper() {
  const [frames, setFrames] = useState([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const timerRef = useRef(null);

  const run = useCallback((newFrames, autoplay = true) => {
    setFrames(newFrames);
    setIndex(0);
    setPlaying(autoplay && newFrames.length > 1);
  }, []);

  const stop = useCallback(() => setPlaying(false), []);

  const next = useCallback(() => {
    setPlaying(false);
    setIndex((i) => Math.min(i + 1, frames.length - 1));
  }, [frames.length]);

  const prev = useCallback(() => {
    setPlaying(false);
    setIndex((i) => Math.max(i - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setPlaying(false);
    setIndex(0);
  }, []);

  // auto-advance while playing
  useEffect(() => {
    if (!playing) return;
    if (index >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    timerRef.current = setTimeout(
      () => setIndex((i) => Math.min(i + 1, frames.length - 1)),
      950 / speed
    );
    return () => clearTimeout(timerRef.current);
  }, [playing, index, frames.length, speed]);

  // keyboard shortcuts: Space = play/pause, ←/→ = step (ignored while typing in inputs)
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.code === "ArrowRight") {
        setPlaying(false);
        setIndex((i) => Math.min(i + 1, frames.length - 1));
      } else if (e.code === "ArrowLeft") {
        setPlaying(false);
        setIndex((i) => Math.max(i - 1, 0));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [frames.length]);

  const current = frames[index] ?? null;
  const idle = frames.length === 0;

  return {
    frames,
    frame: current,
    index,
    playing,
    speed,
    idle,
    atEnd: frames.length > 0 && index === frames.length - 1,
    run,
    stop,
    play: () => setPlaying(true),
    pause: () => setPlaying(false),
    toggle: () => setPlaying((p) => !p),
    next,
    prev,
    reset,
    setSpeed,
    seek: (i) => {
      setPlaying(false);
      setIndex(Math.max(0, Math.min(i, frames.length - 1)));
    },
  };
}

/** small helper to build frames tersely inside generators */
export function F(state, message, opts = {}) {
  return {
    state,
    message,
    highlights: opts.highlights ?? {},
    pointers: opts.pointers ?? {},
    aux: opts.aux ?? {},
    codeLine: opts.codeLine ?? -1,
    error: opts.error ?? false,
  };
}

export function uid() {
  return Math.random().toString(36).slice(2, 9);
}
