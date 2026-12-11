import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import HomePage from "./pages/Home.jsx";
import ArrayPage from "./pages/Array.jsx";
import SinglyListPage from "./pages/SinglyList.jsx";
import DoublyListPage from "./pages/DoublyList.jsx";
import StackPage from "./pages/Stack.jsx";
import QueuePage from "./pages/Queue.jsx";
import AlgorithmsPage from "./pages/Algorithms.jsx";

const PAGES = [
  { id: "home", label: "Home", component: HomePage },
  { id: "array", label: "Array", component: ArrayPage },
  { id: "singly", label: "Singly Linked List", component: SinglyListPage },
  { id: "doubly", label: "Doubly Linked List", component: DoublyListPage },
  { id: "stack", label: "Stack", component: StackPage },
  { id: "queue", label: "Queue", component: QueuePage },
  { id: "algorithms", label: "Algorithms", component: AlgorithmsPage },
];

function pageFromHash() {
  const h = window.location.hash.replace("#/", "");
  return PAGES.some((p) => p.id === h) ? h : "home";
}

export default function App() {
  const [page, setPage] = useState(pageFromHash);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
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
    <header className="sticky top-0 z-50 border-b border-slate-700/40 bg-ink-950/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
        <button onClick={() => go("home")} className="group flex items-center gap-3">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-flare-400 font-mono text-sm font-bold text-white shadow-[0_0_24px_rgba(99,102,241,0.5)] transition group-hover:scale-105">
            DS
          </span>
          <span className="text-left leading-tight">
            <span className="block text-[15px] font-bold text-white">DSA Lab</span>
            <span className="block font-mono text-[10px] tracking-wider text-slate-400 uppercase">CSC313 · Interactive Visualizer</span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 lg:flex">
          {PAGES.map((p) => (
            <button
              key={p.id}
              onClick={() => go(p.id)}
              className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                page === p.id ? "text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {page === p.id && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-lg border border-brand-400/40 bg-brand-500/15"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative">{p.label}</span>
            </button>
          ))}
        </nav>

        <button
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-600/50 text-slate-300 lg:hidden"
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
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                    page === p.id ? "bg-brand-500/15 text-brand-300" : "text-slate-300 hover:bg-ink-800"
                  }`}
                >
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
          crafted by <a className="text-brand-300 hover:underline" href="https://github.com/IABAI-2005" target="_blank" rel="noreferrer">IABAI-2005</a>
        </p>
      </div>
    </footer>
  );
}
