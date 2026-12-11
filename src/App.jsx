import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "./components/ui.jsx";
import HomePage from "./pages/Home.jsx";
import ArrayPage from "./pages/Array.jsx";
import SinglyListPage from "./pages/SinglyList.jsx";
import DoublyListPage from "./pages/DoublyList.jsx";
import StackPage from "./pages/Stack.jsx";
import QueuePage from "./pages/Queue.jsx";
import AlgorithmsPage from "./pages/Algorithms.jsx";

const PAGES = [
  { id: "home", label: "Home", icon: "home", component: HomePage },
  { id: "array", label: "Array", icon: "chart", component: ArrayPage },
  { id: "singly", label: "Singly Linked List", icon: "node", component: SinglyListPage },
  { id: "doubly", label: "Doubly Linked List", icon: "swap", component: DoublyListPage },
  { id: "stack", label: "Stack", icon: "list", component: StackPage },
  { id: "queue", label: "Queue", icon: "arrowIn", component: QueuePage },
  { id: "algorithms", label: "Algorithms", icon: "sort", component: AlgorithmsPage },
];

function pageFromHash() {
  const h = window.location.hash.replace("#/", "");
  return PAGES.some((p) => p.id === h) ? h : "home";
}

export default function App() {
  const [page, setPage] = useState(pageFromHash);
  const [menuOpen, setMenuOpen] = useState(false);
  const spotRef = useRef(null);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // cursor spotlight (subtle glow that follows the mouse)
  useEffect(() => {
    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (spotRef.current) {
          spotRef.current.style.background = `radial-gradient(340px circle at ${e.clientX}px ${e.clientY}px, rgba(99,102,241,0.09), transparent 65%)`;
        }
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const go = (id) => {
    window.location.hash = `/${id}`;
    setPage(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const Active = PAGES.find((p) => p.id === page)?.component ?? HomePage;

  return (
    <div className="app-grid app-backdrop relative min-h-screen">
      <div ref={spotRef} className="pointer-events-none fixed inset-0 z-0 transition-[background] duration-150" />
      <div className="relative z-10">
        <Header page={page} go={go} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
        <AnimatePresence mode="wait">
          <motion.main
            key={page}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-7xl px-4 pt-8 pb-16 sm:px-6"
          >
            <Active go={go} />
          </motion.main>
        </AnimatePresence>
        <Footer />
      </div>
    </div>
  );
}

function Header({ page, go, menuOpen, setMenuOpen }) {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-700/30 bg-ink-950/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <button onClick={() => go("home")} className="group flex items-center gap-3">
          <motion.span
            whileHover={{ rotate: [0, -8, 8, 0], scale: 1.08 }}
            transition={{ duration: 0.45 }}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-flare-400 font-mono text-sm font-bold text-white shadow-[0_0_24px_rgba(99,102,241,0.5)]"
          >
            DS
          </motion.span>
          <span className="text-left leading-tight">
            <span className="block bg-gradient-to-r from-white to-slate-300 bg-clip-text text-[15px] font-bold text-transparent">DSA Lab</span>
            <span className="block font-mono text-[10px] tracking-wider text-slate-500 uppercase">CSC313 · Interactive Visualizer</span>
          </span>
        </button>

        <nav className="hidden items-center gap-0.5 rounded-2xl border border-slate-700/40 bg-ink-900/70 p-1 lg:flex">
          {PAGES.map((p) => {
            const active = page === p.id;
            return (
              <button
                key={p.id}
                onClick={() => go(p.id)}
                className={`relative rounded-xl px-3 py-2 text-[13px] font-medium transition-colors duration-200 ${
                  active ? "text-white" : "text-slate-400 hover:text-slate-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-xl border border-brand-400/40 bg-gradient-to-br from-brand-500/30 to-flare-400/10 shadow-[0_0_18px_rgba(99,102,241,0.35)]"
                  />
                )}
                <span className="relative flex items-center gap-1.5">
                  <Icon name={p.icon} size={13} className={active ? "text-brand-200" : "text-slate-500"} />
                  {p.label}
                </span>
              </button>
            );
          })}
        </nav>

        <button
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-600/50 text-slate-300 transition hover:border-brand-400/60 lg:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-700/40 bg-ink-950/95 lg:hidden"
          >
            <div className="grid gap-1 px-4 py-3">
              {PAGES.map((p) => (
                <button
                  key={p.id}
                  onClick={() => go(p.id)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                    page === p.id ? "bg-brand-500/15 text-brand-300" : "text-slate-300 hover:bg-ink-800"
                  }`}
                >
                  <Icon name={p.icon} size={14} />
                  {p.label}
                </button>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-700/40 py-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <p className="text-xs text-slate-500">
          DSA Lab — built for <span className="text-slate-400">CSC313 Data Structures</span> · Faculty of Artificial
          Intelligence, Delta University for Science &amp; Technology
        </p>
        <p className="font-mono text-xs text-slate-500">
          crafted by <a className="text-brand-300 transition hover:text-brand-200 hover:underline" href="https://github.com/IABAI-2005" target="_blank" rel="noreferrer">IABAI-2005</a>
        </p>
      </div>
    </footer>
  );
}
