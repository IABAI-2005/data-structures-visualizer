import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PageShell, { NoteCard } from "../components/PageShell.jsx";
import {
  ComplexityPill,
  Controls,
  EmptyHint,
  Field,
  Narration,
  OpButton,
  inputCls,
} from "../components/ui.jsx";
import { useStepper, uid, F } from "../lib/stepper.js";

const CODE = [
  "insertFirst(data):",
  "  newNode = new Node(data)",
  "  newNode.next = head",
  "  head = newNode",
  "",
  "insertAtEnd(data):",
  "  newNode = new Node(data)",
  "  if head == null: head = newNode; return",
  "  current = head",
  "  while current.next != null:",
  "      current = current.next      // walk",
  "  current.next = newNode",
  "",
  "delete(value):                    // Lecture 4",
  "  if head == null: return false",
  "  current = prev = head",
  "  if current.data == value:",
  "      head = current.next; return true",
  "  while current != null and current.data != value:",
  "      prev = current; current = current.next",
  "  if current == null: return false // not found",
  "  prev.next = current.next         // link around",
  "  return true",
];

const ADDR = () => "0x" + (0x2000 + Math.floor(Math.random() * 0xfff)).toString(16).toUpperCase();

/* --------------------------------- frames ---------------------------------- */

const st = (nodes, head, message, opts = {}) =>
  F({ nodes: nodes.map((n) => ({ ...n })), head }, message, opts);

const order = (nodes, head) => {
  const map = new Map(nodes.map((n) => [n.key, n]));
  const out = [];
  let cur = head;
  while (cur) {
    const node = map.get(cur);
    if (!node) break;
    out.push(node.key);
    cur = node.next;
  }
  return out;
};

function stepsInsertFirst(nodes, head, v) {
  const frames = [];
  const node = { key: uid(), value: v, next: null, addr: ADDR() };
  const withNew = [...nodes.map((n) => ({ ...n })), node];
  frames.push(st(nodes, head, `Create a new node containing ${v} — it exists in memory but is not linked to the list yet.`, {
    highlights: { [node.key]: "target" },
    pointers: { newNode: node.key },
    codeLine: 1,
  }));
  frames.push(
    st(withNew, head, `newNode.next = ${head ? "head" : "null"} — attach whatever the list currently starts with behind the new node.`, {
      highlights: { [node.key]: "target" },
      pointers: { newNode: node.key },
      aux: { linking: true },
      codeLine: 2,
    })
  );
  frames.push(
    st(withNew, node.key, `head = newNode — the new node becomes the first element. head always points to the entry of the list.`, {
      highlights: { [node.key]: "target" },
      pointers: { head: node.key },
      codeLine: 3,
    })
  );
  frames.push(st(withNew, node.key, `Insert at the beginning is O(1) — no traversal needed, we only rewired two pointers.`));
  return frames;
}

function stepsInsertEnd(nodes, head, v) {
  const frames = [];
  const node = { key: uid(), value: v, next: null, addr: ADDR() };
  const withNew = [...nodes.map((n) => ({ ...n })), node];
  if (!head) {
    frames.push(st(nodes, head, `The list is empty, so newNode simply becomes the head.`));
    frames.push(st(withNew, node.key, `head = newNode. Done in O(1).`, { highlights: { [node.key]: "target" } }));
    return frames;
  }
  frames.push(st(nodes, head, `Insert ${v} at the end — we must walk from head to the last node first.`, { codeLine: 6 }));
  let cur = head;
  const map = new Map(nodes.map((n) => [n.key, n]));
  while (map.get(cur)?.next) {
    frames.push(
      st(nodes, head, `current (${map.get(cur).value}) is not the last node — follow its next pointer.`, {
        highlights: { [cur]: "active" },
        pointers: { current: cur },
        codeLine: 10,
      })
    );
    cur = map.get(cur).next;
  }
  frames.push(
    st(nodes, head, `current (${map.get(cur).value}).next == null → this is the tail.`, {
      highlights: { [cur]: "target" },
      pointers: { current: cur },
      codeLine: 9,
    })
  );
  const linked = withNew.map((n) => (n.key === cur ? { ...n, next: node.key } : { ...n }));
  frames.push(
    st(linked, head, `Link the tail: current.next = newNode. The walk makes this O(n).`, {
      highlights: { [cur]: "target", [node.key]: "target" },
      codeLine: 11,
    })
  );
  frames.push(st(linked, head, `${v} is now the new tail, and its next points to null.`));
  return frames;
}

function stepsInsertAfter(nodes, head, afterValue, v) {
  const frames = [];
  const map = new Map(nodes.map((n) => [n.key, n]));
  const node = { key: uid(), value: v, next: null, addr: ADDR() };
  const withNew = [...nodes.map((n) => ({ ...n })), node];
  frames.push(st(nodes, head, `Insert ${v} after the node holding ${afterValue} — first find that node.`, { codeLine: 8 }));
  let cur = head;
  while (cur && map.get(cur).value !== afterValue) {
    frames.push(
      st(nodes, head, `${map.get(cur).value} ≠ ${afterValue} — move on.`, {
        highlights: { [cur]: "active" },
        pointers: { current: cur },
        codeLine: 10,
      })
    );
    cur = map.get(cur).next;
  }
  if (!cur) {
    frames.push(st(nodes, head, `Value ${afterValue} is not in the list — insertion aborted.`, { codeLine: 21, error: true }));
    return frames;
  }
  frames.push(
    st(nodes, head, `Found it — current is the node holding ${afterValue}.`, {
      highlights: { [cur]: "target" },
      pointers: { current: cur },
      codeLine: 10,
    })
  );
  frames.push(
    st(withNew, head, `newNode.next = current.next — the new node first grabs the rest of the list.`, {
      highlights: { [node.key]: "target", [cur]: "target" },
      pointers: { current: cur, newNode: node.key },
      codeLine: 2,
    })
  );
  const linked = withNew.map((n) => (n.key === cur ? { ...n, next: node.key } : { ...n }));
  frames.push(
    st(linked, head, `current.next = newNode — now splice it in. O(1) once the node is found.`, {
      highlights: { [cur]: "target", [node.key]: "target" },
      codeLine: 3,
    })
  );
  return frames;
}

function stepsDelete(nodes, head, v) {
  const frames = [];
  if (!head) {
    return [st(nodes, head, `The list is empty (head == null) — nothing to delete, return false.`, { codeLine: 14, error: true })];
  }
  frames.push(st(nodes, head, `Delete the node holding ${v}. Start with current = prev = head.`, {
    highlights: { [head]: "active" },
    pointers: { current: head, prev: head },
    codeLine: 15,
  }));
  const map = new Map(nodes.map((n) => [n.key, n]));
  let cur = head;
  if (map.get(cur).value === v) {
    frames.push(
      st(nodes, head, `The head itself holds ${v} → head = current.next. The first node is unlinked.`, {
        highlights: { [cur]: "danger" },
        pointers: { current: cur },
        codeLine: 17,
      })
    );
    const after = map.get(cur).next;
    frames.push(
      st(nodes, after, `head now points to ${after ? map.get(after).value : "null"}. O(1) deletion at the head.`, {
        pointers: { head: after },
      })
    );
    return frames;
  }
  while (cur && map.get(cur).value !== v) {
    const nxt = map.get(cur).next;
    frames.push(
      st(nodes, head, `${map.get(cur).value} ≠ ${v} — walk on: prev = current, current = current.next.`, {
        highlights: { [cur]: "active" },
        pointers: { current: cur, prev: map.get(cur).next ? cur : cur },
        codeLine: 19,
      })
    );
    if (nxt == null) {
      frames.push(st(nodes, head, `Reached the end (current == null) — ${v} is not in the list, return false.`, { codeLine: 20, error: true }));
      return frames;
    }
    frames.push(
      st(nodes, head, `prev = ${map.get(cur).value}, current = ${map.get(nxt).value}.`, {
        highlights: { [nxt]: "active" },
        pointers: { current: nxt, prev: cur },
        codeLine: 19,
      })
    );
    cur = nxt;
  }
  // found at cur
  frames.push(
    st(nodes, head, `current (${v}) matches — link around it: prev.next = current.next.`, {
      highlights: { [cur]: "danger" },
      pointers: { current: cur, prev: nodes.find((n) => n.next === cur)?.key },
      codeLine: 21,
    })
  );
  const prevNode = nodes.find((n) => n.next === cur);
  const linked = nodes.map((n) => (n.key === prevNode?.key ? { ...n, next: map.get(cur).next } : { ...n }));
  frames.push(
    st(linked, head, `The node is bypassed — the list skips from ${map.get(prevNode.key).value} straight to the next node.`, {
      highlights: { [cur]: "danger" },
      codeLine: 21,
    })
  );
  const gone = linked.filter((n) => n.key !== cur);
  frames.push(st(gone, head, `Node freed. No shifting needed — that is why linked lists delete efficiently.`, {}));
  return frames;
}

function stepsSearch(nodes, head, v) {
  const frames = [];
  const map = new Map(nodes.map((n) => [n.key, n]));
  frames.push(st(nodes, head, `Search for ${v} — linked lists only support sequential access, start at head.`, { codeLine: 15 }));
  let cur = head;
  let i = 0;
  while (cur) {
    const node = map.get(cur);
    const hit = node.value === v;
    frames.push(
      st(nodes, head, hit ? `current.data = ${v} — found after ${i + 1} step${i ? "s" : ""}!` : `current.data = ${node.value} ≠ ${v} — follow next.`, {
        highlights: { [cur]: hit ? "target" : "active" },
        pointers: { current: cur },
        aux: { probe: i },
        codeLine: 18,
      })
    );
    if (hit) return frames;
    cur = node.next;
    i++;
  }
  frames.push(st(nodes, head, `current == null — ${v} is not in the list. O(n) worst case.`, { codeLine: 20, error: true }));
  return frames;
}

function stepsTraverse(nodes, head) {
  const frames = [];
  const map = new Map(nodes.map((n) => [n.key, n]));
  frames.push(st(nodes, head, `Traversal (display) — follow next pointers from head until null.`, { codeLine: 9, aux: { out: [] } }));
  let cur = head;
  const out = [];
  while (cur) {
    out.push(map.get(cur).value);
    frames.push(
      st(nodes, head, `Visit node ${map.get(cur).value} → list so far: ${out.join(" → ")}`, {
        highlights: { [cur]: "active" },
        pointers: { current: cur },
        aux: { out: [...out] },
        codeLine: 10,
      })
    );
    cur = map.get(cur).next;
  }
  frames.push(st(nodes, head, `next == null — end of the list. Displayed ${out.length} nodes.`, { aux: { out: [...out] } }));
  return frames;
}

/* --------------------------------- rendering ------------------------------- */

function Arrow({ animated = true }) {
  return (
    <svg width="34" height="14" viewBox="0 0 34 14" className="shrink-0">
      <line x1="1" y1="7" x2="26" y2="7" stroke="url(#sllgrad)" strokeWidth="2" className={animated ? "link-flow" : ""} />
      <path d="M25 2.5 L33 7 L25 11.5 Z" fill="#818cf8" />
      <defs>
        <linearGradient id="sllgrad" x1="0" x2="1">
          <stop offset="0" stopColor="#6366f1" stopOpacity="0.2" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function SllNode({ node, role, pointer, isHead, nextLabel }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.6, y: -30 }}
      animate={{
        opacity: role === "danger" ? 0.3 : 1,
        scale: 1,
        y: 0,
        transition: { type: "spring", stiffness: 380, damping: 28 },
      }}
      exit={{ opacity: 0, scale: 0.4, y: 40, transition: { duration: 0.25 } }}
      className="relative"
    >
      {/* head pointer */}
      <div className="absolute -top-8 left-0 flex h-6 items-center">
        <AnimatePresence>
          {isHead && (
            <motion.span layoutId="sll-head" transition={{ type: "spring", stiffness: 400, damping: 30 }} className="flex items-center gap-1">
              <span className="rounded-md bg-flare-400 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-950 shadow-[0_0_16px_rgba(232,121,249,0.6)]">HEAD</span>
              <svg width="16" height="12" viewBox="0 0 16 12">
                <path d="M8 0 L8 8 M4.5 5 L8 9 L11.5 5" stroke="#e879f9" strokeWidth="2" fill="none" strokeLinecap="round" />
              </svg>
            </motion.span>
          )}
        </AnimatePresence>
        {pointer === "newNode" && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-md bg-mint-400 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-950">
            newNode
          </motion.span>
        )}
      </div>
      {pointer === "current" && (
        <motion.span layoutId="sll-cur" className="absolute -bottom-7 left-1/2 -translate-x-1/2 rounded-md bg-brand-500 px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow-[0_0_14px_rgba(99,102,241,0.7)]">
          current
        </motion.span>
      )}
      {pointer === "prev" && (
        <motion.span layoutId="sll-prev" className="absolute -bottom-7 left-1/2 -translate-x-1/2 rounded-md bg-slate-400 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-950">
          prev
        </motion.span>
      )}

      <motion.div
        animate={
          role
            ? {
                boxShadow:
                  role === "target"
                    ? "0 0 0 2px rgba(52,211,153,0.9), 0 0 24px rgba(52,211,153,0.5)"
                    : role === "danger"
                    ? "0 0 0 2px rgba(248,113,113,0.9), 0 0 24px rgba(248,113,113,0.5)"
                    : "0 0 0 2px rgba(129,140,248,0.9), 0 0 24px rgba(99,102,241,0.55)",
              }
            : { boxShadow: "0 0 0 0px rgba(0,0,0,0)" }
        }
        transition={{ duration: 0.2 }}
        className="flex overflow-hidden rounded-lg border border-slate-500/40 font-mono"
      >
        <span className="flex h-14 w-14 items-center justify-center bg-ink-800/90 text-base font-bold text-white">{node.value}</span>
        <span className="flex h-14 w-16 flex-col items-center justify-center border-l border-slate-600/50 bg-ink-850/90">
          <span className="text-[8px] tracking-wider text-slate-500 uppercase">next</span>
          <span className={`text-[9px] ${nextLabel === "null" ? "text-slate-500" : "text-brand-300"}`}>{nextLabel}</span>
        </span>
      </motion.div>
      <span className="mt-1 block text-center font-mono text-[9px] text-slate-600">{node.addr}</span>
    </motion.div>
  );
}

const INIT = [10, 20, 30].map((v) => ({ key: uid(), value: v, next: null, addr: ADDR() }));
INIT[0].next = INIT[1].key;
INIT[1].next = INIT[2].key;

const OPS = [
  ["insertFirst", "Insert First", "brand"],
  ["insertEnd", "Insert End", "brand"],
  ["insertAfter", "Insert After", "brand"],
  ["delete", "Delete", "rose"],
  ["search", "Search", "mint"],
  ["traverse", "Traverse", "mint"],
];

export default function SinglyListPage() {
  const stepper = useStepper();
  const [nodes, setNodes] = useState(INIT);
  const [head, setHead] = useState(INIT[0]?.key ?? null);
  const [op, setOp] = useState("insertFirst");
  const [value, setValue] = useState("5");
  const [target, setTarget] = useState("20");

  const frame = stepper.frame;
  const view = frame?.state ?? { nodes, head };
  const hl = frame?.highlights ?? {};
  const ptr = frame?.pointers ?? {};

  const run = () => {
    const v = Number.isNaN(parseInt(value, 10)) ? 0 : parseInt(value, 10);
    const t = Number.isNaN(parseInt(target, 10)) ? 0 : parseInt(target, 10);
    let frames, commit;
    if (op === "insertFirst") {
      frames = stepsInsertFirst(nodes, head, v);
      commit = applyInsertFirst(nodes, head, v);
    } else if (op === "insertEnd") {
      frames = stepsInsertEnd(nodes, head, v);
      commit = applyInsertEnd(nodes, head, v);
    } else if (op === "insertAfter") {
      frames = stepsInsertAfter(nodes, head, t, v);
      if (!frames[frames.length - 1].error) commit = applyInsertAfter(nodes, head, t, v);
    } else if (op === "delete") {
      frames = stepsDelete(nodes, head, t);
      if (!frames[frames.length - 1].error) commit = applyDelete(nodes, head, t);
    } else if (op === "search") {
      frames = stepsSearch(nodes, head, t);
    } else if (op === "traverse") {
      frames = stepsTraverse(nodes, head);
    }
    if (commit) {
      setNodes(commit[0]);
      setHead(commit[1]);
    }
    stepper.run(frames, true);
  };

  // committed (final) versions of each operation
  function applyInsertFirst(nds, hd, v) {
    const node = { key: uid(), value: v, next: hd, addr: ADDR() };
    return [[...nds.map((n) => ({ ...n })), node], node.key];
  }
  function applyInsertEnd(nds, hd, v) {
    const node = { key: uid(), value: v, next: null, addr: ADDR() };
    if (!hd) return [[node], node.key];
    const map = new Map(nds.map((n) => [n.key, n]));
    let cur = hd;
    while (map.get(cur).next) cur = map.get(cur).next;
    return [nds.map((n) => (n.key === cur ? { ...n, next: node.key } : { ...n })), hd];
  }
  function applyInsertAfter(nds, hd, afterValue, v) {
    const map = new Map(nds.map((n) => [n.key, n]));
    let cur = hd;
    while (cur && map.get(cur).value !== afterValue) cur = map.get(cur).next;
    if (!cur) return null;
    const node = { key: uid(), value: v, next: map.get(cur).next, addr: ADDR() };
    return [[...nds.map((n) => ({ ...n })), node].map((n) => (n.key === cur ? { ...n, next: node.key } : n)), hd];
  }
  function applyDelete(nds, hd, v) {
    const map = new Map(nds.map((n) => [n.key, n]));
    if (map.get(hd)?.value === v) return [nds.filter((n) => n.key !== hd), map.get(hd).next];
    let cur = hd;
    while (cur) {
      const nxt = map.get(cur).next;
      if (nxt && map.get(nxt).value === v) {
        return [nds.filter((n) => n.key !== nxt).map((n) => (n.key === cur ? { ...n, next: map.get(nxt).next } : n)), hd];
      }
      cur = nxt;
    }
    return null;
  }

  // render order follows the actual next pointers
  const orderKeys = order(view.nodes, view.head);
  const map = new Map(view.nodes.map((n) => [n.key, n]));
  const ordered = orderKeys.map((k) => map.get(k));
  const floating = view.nodes.filter((n) => !orderKeys.includes(n.key));
  const addrOf = (key) => (key ? map.get(key)?.addr ?? "?" : "null");

  const showValue = ["insertFirst", "insertEnd", "insertAfter"].includes(op);
  const showTarget = ["insertAfter", "delete", "search"].includes(op);

  return (
    <PageShell
      icon={<ListIcon />}
      title="Singly Linked List"
      description={
        "A chain of nodes scattered across memory (Lecture 4). Each node holds data plus a next pointer to the following node; head marks the entry point and the tail's next is null. Great for insertions and deletions — no shifting, just rewiring."
      }
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-xs text-slate-500">insert first · delete head</span>
          <ComplexityPill label="O(n)" />
          <span className="text-xs text-slate-500">traverse · search · insert end</span>
        </>
      }
      codeTitle="Linked list operations — pseudocode (Lecture 4)"
      code={CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <NoteCard title="Linked list vs array">
          Non-contiguous memory, allocated node by node. Insertion/deletion is efficient (O(1) at the head), but access
          is sequential — to reach index i you must walk i links.
        </NoteCard>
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
          {showValue && (
            <Field label="New value">
              <input className={inputCls} type="number" value={value} onChange={(e) => setValue(e.target.value)} />
            </Field>
          )}
          {showTarget && (
            <Field label={op === "insertAfter" ? "Insert after value" : op === "delete" ? "Value to delete" : "Value to find"}>
              <input className={inputCls} type="number" value={target} onChange={(e) => setTarget(e.target.value)} />
            </Field>
          )}
          <button
            onClick={run}
            className="rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(99,102,241,0.8)] transition hover:brightness-110 active:scale-95"
          >
            Run
          </button>
          <span className="ml-auto font-mono text-xs text-slate-500">
            head = {head ? map.get(head)?.value : "null"} · {view.nodes.length} node{view.nodes.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <div className="glass rounded-2xl p-4 sm:p-6">
        {ordered.length === 0 && floating.length === 0 ? (
          <EmptyHint>The list is empty — head points to null. Insert a node to begin.</EmptyHint>
        ) : (
          <>
            <div className="overflow-x-auto pb-10 pt-10">
              <div className="flex min-w-max items-center gap-0 px-2">
                <AnimatePresence initial={false}>
                  {ordered.map((node, idx) => (
                    <div key={node.key} className="flex items-center">
                      <SllNode
                        node={node}
                        role={hl[node.key]}
                        pointer={ptr.current === node.key ? "current" : ptr.prev === node.key ? "prev" : null}
                        isHead={view.head === node.key}
                        nextLabel={addrOf(node.next)}
                      />
                      {idx < ordered.length - 1 ? <Arrow /> : <EndCap />}
                    </div>
                  ))}
                </AnimatePresence>
                {ordered.length === 0 && <span className="font-mono text-sm text-slate-500">head → null</span>}
              </div>
            </div>

            {floating.length > 0 && (
              <div className="mt-2 rounded-xl border border-dashed border-mint-300/40 bg-mint-400/5 p-4">
                <p className="mb-3 font-mono text-[10px] tracking-wider text-mint-300/80 uppercase">new node — in memory, not yet linked</p>
                <div className="flex gap-4">
                  <AnimatePresence>
                    {floating.map((node) => (
                      <SllNode
                        key={node.key}
                        node={node}
                        role={hl[node.key]}
                        pointer={ptr.newNode === node.key ? "newNode" : null}
                        nextLabel={node.next ? addrOf(node.next) : "null"}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </>
        )}

        {frame?.aux?.out && (
          <div className="mt-3 border-t border-slate-700/30 pt-3 font-mono text-xs text-slate-400">
            display: <span className="text-mint-300">{frame.aux.out.join(" → ") || "—"}</span>
          </div>
        )}
      </div>

      <Narration message={frame?.message} error={frame?.error} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function EndCap() {
  return (
    <span className="ml-2 rounded-md border border-slate-600/50 bg-ink-900/60 px-2 py-1 font-mono text-[10px] text-slate-500">
      null
    </span>
  );
}

function ListIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2.5" y="9" width="6" height="6" rx="1.2" />
      <rect x="14.5" y="9" width="6" height="6" rx="1.2" />
      <path d="M8.5 12h6" strokeLinecap="round" />
      <path d="M15.5 14.5 L18.5 12 L15.5 9.5" fill="currentColor" stroke="none" />
    </svg>
  );
}
