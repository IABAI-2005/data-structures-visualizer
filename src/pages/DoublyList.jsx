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

/* pseudocode taken verbatim from the "Doubly Linked List Insertion" session + delete section */
const CODE = [
  "insertFirst(item):",
  "  n = new Node(item)",
  "  n.next = head",
  "  if head != null: head.prev = n",
  "  head = n                        // O(1)",
  "",
  "append(item):                      // insert last",
  "  n = new Node(item)",
  "  if head == null: head = n; return",
  "  current = head",
  "  while current.next != null:      // walk to last",
  "      current = current.next",
  "  current.next = n",
  "  n.prev = current",
  "",
  "insertAtPosition(item, position):",
  "  if position == 0: insertFirst(item); return",
  "  while current != null and index < position - 1:",
  "      current = current.next; index++",
  "  if current == null: out of bounds; return",
  "  n.next = current.next",
  "  n.prev = current",
  "  if current.next != null: current.next.prev = n",
  "  current.next = n",
  "",
  "deleteFirst():",
  "  head = head.next; head.prev = null",
];

const ADDR = () => "0x" + (0x5000 + Math.floor(Math.random() * 0xfff)).toString(16).toUpperCase();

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

/* ------------------------------- generators -------------------------------- */

function stepsInsertFirst(nodes, head, v) {
  const frames = [];
  const node = { key: uid(), value: v, next: null, prev: null, addr: ADDR() };
  const withNew = [...nodes.map((n) => ({ ...n })), node];
  frames.push(st(nodes, head, `Create node ${v} — alive in memory, still unlinked.`, {
    highlights: { [node.key]: "target" },
    pointers: { newNode: node.key },
    codeLine: 1,
  }));
  frames.push(st(withNew, head, `n.next = head — the new node points forward at the current first node.`, {
    highlights: { [node.key]: "target" },
    pointers: { newNode: node.key },
    codeLine: 2,
  }));
  if (head) {
    frames.push(st(withNew, head, `head != null, so head.prev = n — the old first node now points back at the new node.`, {
      highlights: { [node.key]: "target", [head]: "target" },
      pointers: { newNode: node.key },
      aux: { linkingPrev: true },
      codeLine: 3,
    }));
  } else {
    frames.push(st(withNew, head, `head == null — the list was empty, so there is no old head to link back.`, {
      highlights: { [node.key]: "target" },
      codeLine: 3,
    }));
  }
  frames.push(st(withNew, node.key, `head = n — insertion at the front is O(1).`, {
    highlights: { [node.key]: "target" },
    pointers: { head: node.key },
    codeLine: 4,
  }));
  return frames;
}

function stepsAppend(nodes, head, v) {
  const frames = [];
  const node = { key: uid(), value: v, next: null, prev: null, addr: ADDR() };
  const withNew = [...nodes.map((n) => ({ ...n })), node];
  if (!head) {
    frames.push(st(nodes, head, `List is empty → head = n.`, { highlights: { [node.key]: "target" } }));
    frames.push(st(withNew, node.key, `head = n — done in O(1).`, { highlights: { [node.key]: "target" } }));
    return frames;
  }
  frames.push(st(nodes, head, `Append ${v} — walk until current is the last node.`, { codeLine: 10 }));
  const map = new Map(nodes.map((n) => [n.key, n]));
  let cur = head;
  while (map.get(cur).next) {
    frames.push(
      st(nodes, head, `${map.get(cur).value}.next != null — keep walking forward.`, {
        highlights: { [cur]: "active" },
        pointers: { current: cur },
        codeLine: 11,
      })
    );
    cur = map.get(cur).next;
  }
  frames.push(
    st(nodes, head, `current (${map.get(cur).value}) is the last node.`, {
      highlights: { [cur]: "target" },
      pointers: { current: cur },
      codeLine: 10,
    })
  );
  const linked = withNew.map((n) => (n.key === cur ? { ...n, next: node.key } : { ...n }));
  frames.push(st(linked, head, `current.next = n — link forward…`, {
    highlights: { [cur]: "target", [node.key]: "target" },
    codeLine: 12,
  }));
  const both = linked.map((n) => (n.key === node.key ? { ...n, prev: cur } : n));
  frames.push(st(both, head, `…and n.prev = current — link backward. The chain is double-linked now.`, {
    highlights: { [cur]: "target", [node.key]: "target" },
    codeLine: 13,
  }));
  frames.push(st(both, head, `Append costs O(n) because of the walk to the tail.`));
  return frames;
}

function stepsInsertAtPosition(nodes, head, v, pos) {
  const frames = [];
  const map = new Map(nodes.map((n) => [n.key, n]));
  if (pos === 0) {
    frames.push(st(nodes, head, `position == 0 → this is just insertFirst.`, { codeLine: 16 }));
    return [...frames, ...stepsInsertFirst(nodes, head, v)];
  }
  if (pos < 0) {
    return [st(nodes, head, `Position ${pos} is invalid.`, { codeLine: 19, error: true })];
  }
  const node = { key: uid(), value: v, next: null, prev: null, addr: ADDR() };
  const withNew = [...nodes.map((n) => ({ ...n })), node];
  frames.push(st(nodes, head, `Insert ${v} at position ${pos} — traverse to the node just before it.`, { codeLine: 16 }));
  let cur = head;
  let index = 0;
  while (cur && index < pos - 1) {
    const nxt = map.get(cur).next;
    if (nxt == null) break;
    frames.push(
      st(nodes, head, `index ${index} < position-1 (${pos - 1}) → current = current.next.`, {
        highlights: { [cur]: "active" },
        pointers: { current: cur },
        codeLine: 18,
      })
    );
    cur = nxt;
    index++;
  }
  if (!cur || index < pos - 1) {
    frames.push(st(nodes, head, `current == null → position ${pos} is out of bounds.`, { codeLine: 19, error: true }));
    return frames;
  }
  frames.push(
    st(nodes, head, `current is the node before position ${pos}.`, {
      highlights: { [cur]: "target" },
      pointers: { current: cur },
      codeLine: 19,
    })
  );
  const nextKey = map.get(cur).next;
  frames.push(
    st(withNew, head, `n.next = current.next · n.prev = current — the new node links to both neighbours first.`, {
      highlights: { [node.key]: "target", [cur]: "target" },
      pointers: { current: cur, newNode: node.key },
      codeLine: 20,
    })
  );
  let linked = withNew.map((n) => (n.key === node.key ? { ...n, next: nextKey, prev: cur } : n));
  if (nextKey) {
    linked = linked.map((n) => (n.key === nextKey ? { ...n, prev: node.key } : n));
    frames.push(st(linked, head, `current.next.prev = n — the node after also points back at the new node.`, {
      highlights: { [node.key]: "target", [nextKey]: "target" },
      codeLine: 22,
    }));
  }
  const final = linked.map((n) => (n.key === cur ? { ...n, next: node.key } : n));
  frames.push(st(final, head, `current.next = n — splice complete. Order of linking matters: new node first, neighbours second.`, {
    highlights: { [cur]: "target", [node.key]: "target" },
    codeLine: 23,
  }));
  frames.push(st(final, head, `O(n) — the walk to position dominates.`));
  return frames;
}

function stepsDeleteFirst(nodes, head) {
  const frames = [];
  if (!head) return [st(nodes, head, `List is empty — nothing to delete.`, { error: true })];
  const map = new Map(nodes.map((n) => [n.key, n]));
  frames.push(st(nodes, head, `Delete first node (${map.get(head).value}).`, {
    highlights: { [head]: "danger" },
    codeLine: 26,
  }));
  const nextKey = map.get(head).next;
  frames.push(st(nodes, nextKey, `head = head.next${nextKey ? " — the second node becomes the new head" : " — list becomes empty"}.`, {
    pointers: { head: nextKey },
    codeLine: 26,
  }));
  const fixed = nodes.filter((n) => n.key !== head).map((n) => (n.key === nextKey ? { ...n, prev: null } : n));
  frames.push(st(fixed, nextKey, `head.prev = null — the new first node must not point backwards. O(1).`, { pointers: { head: nextKey } }));
  return frames;
}

function stepsDeleteLast(nodes, head) {
  const frames = [];
  if (!head) return [st(nodes, head, `List is empty — nothing to delete.`, { error: true })];
  const map = new Map(nodes.map((n) => [n.key, n]));
  frames.push(st(nodes, head, `Delete last node — walk to the tail.`, {}));
  let cur = head;
  while (map.get(cur).next) {
    frames.push(
      st(nodes, head, `${map.get(cur).value}.next != null — keep walking.`, {
        highlights: { [cur]: "active" },
        pointers: { current: cur },
      })
    );
    cur = map.get(cur).next;
  }
  frames.push(st(nodes, head, `Tail found (${map.get(cur).value}). Its previous node is ${map.get(cur).prev ? map.get(map.get(cur).prev).value : "none"}.`, {
    highlights: { [cur]: "danger" },
    pointers: { current: cur },
  }));
  const prevKey = map.get(cur).prev;
  if (!prevKey) {
    frames.push(st(nodes, [], null, `It was the only node → head = null. List is now empty.`));
    return frames;
  }
  const linked = nodes.map((n) => (n.key === prevKey ? { ...n, next: null } : n));
  frames.push(st(linked, head, `current.prev.next = null — the previous node becomes the new tail. No back-walk needed: prev gave us direct access.`, {
    highlights: { [prevKey]: "target" },
  }));
  const gone = linked.filter((n) => n.key !== cur);
  frames.push(st(gone, head, `Node freed. O(n) only because of the walk — the unlink itself is O(1).`));
  return frames;
}

function stepsDeleteAtPosition(nodes, head, pos) {
  const frames = [];
  if (!head) return [st(nodes, head, `List is empty.`, { error: true })];
  if (pos === 0) {
    frames.push(st(nodes, head, `position == 0 → deleteFirst.`, {}));
    return [...frames, ...stepsDeleteFirst(nodes, head)];
  }
  const map = new Map(nodes.map((n) => [n.key, n]));
  frames.push(st(nodes, head, `Delete node at position ${pos} — walk to it.`, {}));
  let cur = head;
  let index = 0;
  while (cur && index < pos) {
    const nxt = map.get(cur).next;
    if (nxt == null) break;
    frames.push(
      st(nodes, head, `index ${index} < ${pos} → move forward.`, {
        highlights: { [cur]: "active" },
        pointers: { current: cur },
      })
    );
    cur = nxt;
    index++;
  }
  if (index < pos) {
    return [...frames, st(nodes, head, `Position ${pos} is out of bounds — only ${index + 1} nodes.`, { error: true })];
  }
  frames.push(st(nodes, head, `Target found: ${map.get(cur).value} at position ${pos}.`, {
    highlights: { [cur]: "danger" },
    pointers: { current: cur },
  }));
  const prevKey = map.get(cur).prev;
  const nextKey = map.get(cur).next;
  let linked = nodes.map((n) => (n.key === prevKey ? { ...n, next: nextKey } : n));
  if (nextKey) linked = linked.map((n) => (n.key === nextKey ? { ...n, prev: prevKey } : n));
  frames.push(st(linked, head, `Both neighbours re-linked to each other — prev.next = current.next, next.prev = current.prev.`, {
    highlights: { [cur]: "danger" },
  }));
  const gone = linked.filter((n) => n.key !== cur);
  frames.push(st(gone, head, `Node removed. The doubly links made both sides reachable in O(1).`));
  return frames;
}

function stepsTraverseForward(nodes, head) {
  const frames = [];
  const map = new Map(nodes.map((n) => [n.key, n]));
  frames.push(st(nodes, head, `Forward traversal — head → … → null.`, { aux: { out: [] } }));
  let cur = head;
  const out = [];
  while (cur) {
    out.push(map.get(cur).value);
    frames.push(st(nodes, head, `Visit ${map.get(cur).value} → ${out.join(" ⇄ ")}`, {
      highlights: { [cur]: "active" },
      pointers: { current: cur },
      aux: { out: [...out] },
    }));
    cur = map.get(cur).next;
  }
  frames.push(st(nodes, head, `Reached null — forward traversal done.`, { aux: { out } }));
  return frames;
}

function stepsTraverseBackward(nodes, head) {
  const frames = [];
  if (!head) return [st(nodes, head, `List is empty.`, { error: true })];
  const map = new Map(nodes.map((n) => [n.key, n]));
  frames.push(st(nodes, head, `Backward traversal — the superpower of a doubly linked list. First walk to the tail.`, { aux: { out: [] } }));
  let cur = head;
  while (map.get(cur).next) {
    frames.push(st(nodes, head, `Walk forward to find the tail… at ${map.get(cur).value}.`, {
      highlights: { [cur]: "active" },
      pointers: { current: cur },
    }));
    cur = map.get(cur).next;
  }
  frames.push(st(nodes, head, `Tail is ${map.get(cur).value} — now follow prev pointers backwards.`, {
    highlights: { [cur]: "target" },
    pointers: { current: cur },
  }));
  const out = [];
  while (cur) {
    out.push(map.get(cur).value);
    frames.push(st(nodes, head, `Visit ${map.get(cur).value} → ${out.join(" ⇄ ")}`, {
      highlights: { [cur]: "active" },
      pointers: { current: cur },
      aux: { out: [...out] },
    }));
    cur = map.get(cur).prev;
  }
  frames.push(st(nodes, head, `prev == null — we are back at the head. Bidirectional traversal complete.`, { aux: { out } }));
  return frames;
}

/* -------------------------------- committed ops ----------------------------- */

function mkNode(v) {
  return { key: uid(), value: v, next: null, prev: null, addr: ADDR() };
}

const commitInsertFirst = (nds, hd, v) => {
  const node = mkNode(v);
  node.next = hd;
  return [nds.map((n) => (n.key === hd ? { ...n, prev: node.key } : n)).concat([{ ...node }]), node.key];
};
const commitAppend = (nds, hd, v) => {
  const node = mkNode(v);
  if (!hd) return [[node], node.key];
  const map = new Map(nds.map((n) => [n.key, n]));
  let cur = hd;
  while (map.get(cur).next) cur = map.get(cur).next;
  return [
    nds.map((n) => (n.key === cur ? { ...n, next: node.key } : n)).concat([{ ...node, prev: cur }]),
    hd,
  ];
};
const commitInsertAtPos = (nds, hd, v, pos) => {
  if (pos === 0) return commitInsertFirst(nds, hd, v);
  const map = new Map(nds.map((n) => [n.key, n]));
  let cur = hd;
  let index = 0;
  while (cur && index < pos - 1) {
    cur = map.get(cur).next;
    index++;
  }
  if (!cur || index < pos - 1) return null;
  const node = mkNode(v);
  const nextKey = map.get(cur).next;
  node.next = nextKey;
  node.prev = cur;
  return [
    nds
      .map((n) => (n.key === cur ? { ...n, next: node.key } : n.key === nextKey ? { ...n, prev: node.key } : n))
      .concat([{ ...node }]),
    hd,
  ];
};
const commitDeleteFirst = (nds, hd) => {
  if (!hd) return null;
  const map = new Map(nds.map((n) => [n.key, n]));
  const nextKey = map.get(hd).next;
  return [nds.filter((n) => n.key !== hd).map((n) => (n.key === nextKey ? { ...n, prev: null } : n)), nextKey];
};
const commitDeleteLast = (nds, hd) => {
  if (!hd) return null;
  const map = new Map(nds.map((n) => [n.key, n]));
  if (!map.get(hd).next) return [[], null];
  let cur = hd;
  while (map.get(cur).next) cur = map.get(cur).next;
  const prevKey = map.get(cur).prev;
  return [nds.filter((n) => n.key !== cur).map((n) => (n.key === prevKey ? { ...n, next: null } : n)), hd];
};
const commitDeleteAtPos = (nds, hd, pos) => {
  if (!hd) return null;
  if (pos === 0) return commitDeleteFirst(nds, hd);
  const map = new Map(nds.map((n) => [n.key, n]));
  let cur = hd;
  let index = 0;
  while (cur && index < pos) {
    cur = map.get(cur).next;
    index++;
  }
  if (!cur || index < pos) return null;
  const prevKey = map.get(cur).prev;
  const nextKey = map.get(cur).next;
  return [
    nds
      .filter((n) => n.key !== cur)
      .map((n) => (n.key === prevKey ? { ...n, next: nextKey } : n.key === nextKey ? { ...n, prev: prevKey } : n)),
    hd,
  ];
};

/* ---------------------------------- view ----------------------------------- */

function DllNode({ node, role, pointer, isHead, prevLabel, nextLabel, dir }) {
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
      <div className="absolute -top-8 left-0 flex h-6 items-center gap-1">
        <AnimatePresence>
          {isHead && (
            <motion.span layoutId="dll-head" transition={{ type: "spring", stiffness: 400, damping: 30 }} className="flex items-center gap-1">
              <span className="rounded-md bg-flare-400 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-950 shadow-[0_0_16px_rgba(232,121,249,0.6)]">HEAD</span>
              <svg width="16" height="12" viewBox="0 0 16 12">
                <path d="M8 0 L8 8 M4.5 5 L8 9 L11.5 5" stroke="#e879f9" strokeWidth="2" fill="none" strokeLinecap="round" />
              </svg>
            </motion.span>
          )}
        </AnimatePresence>
        {pointer === "newNode" && (
          <span className="rounded-md bg-mint-400 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-950">newNode</span>
        )}
      </div>
      {pointer === "current" && (
        <motion.span layoutId="dll-cur" className="absolute -bottom-7 left-1/2 -translate-x-1/2 rounded-md bg-brand-500 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
          current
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
        <span className="flex h-14 w-14 flex-col items-center justify-center bg-ink-850/90">
          <span className="text-[8px] tracking-wider text-slate-500 uppercase">prev</span>
          <span className={`text-[9px] ${prevLabel === "null" ? "text-slate-500" : "text-flare-300"}`}>{prevLabel}</span>
        </span>
        <span className="flex h-14 w-12 items-center justify-center bg-ink-800/90 text-base font-bold text-white">{node.value}</span>
        <span className="flex h-14 w-14 flex-col items-center justify-center bg-ink-850/90">
          <span className="text-[8px] tracking-wider text-slate-500 uppercase">next</span>
          <span className={`text-[9px] ${nextLabel === "null" ? "text-slate-500" : "text-brand-300"}`}>{nextLabel}</span>
        </span>
      </motion.div>
      <span className="mt-1 block text-center font-mono text-[9px] text-slate-600">{node.addr}</span>
    </motion.div>
  );
}

function DoubleArrow() {
  return (
    <svg width="36" height="26" viewBox="0 0 36 26" className="shrink-0">
      <line x1="1" y1="8" x2="27" y2="8" stroke="#818cf8" strokeWidth="2" className="link-flow" />
      <path d="M26 3.5 L34 8 L26 12.5 Z" fill="#818cf8" />
      <line x1="9" y1="18" x2="35" y2="18" stroke="#e879f9" strokeWidth="2" className="link-flow" />
      <path d="M10 13.5 L2 18 L10 22.5 Z" fill="#e879f9" />
    </svg>
  );
}

const INIT = [10, 20, 30].map((v) => {
  const n = mkNode(v);
  return n;
});
INIT[0].next = INIT[1].key;
INIT[1].prev = INIT[0].key;
INIT[1].next = INIT[2].key;
INIT[2].prev = INIT[1].key;

const OPS = [
  ["insertFirst", "Insert First", "brand"],
  ["append", "Append (last)", "brand"],
  ["insertAtPos", "Insert at Position", "brand"],
  ["deleteFirst", "Delete First", "rose"],
  ["deleteLast", "Delete Last", "rose"],
  ["deleteAtPos", "Delete at Position", "rose"],
  ["traverseF", "Traverse →", "mint"],
  ["traverseB", "Traverse ←", "mint"],
];

export default function DoublyListPage() {
  const stepper = useStepper();
  const [nodes, setNodes] = useState(INIT);
  const [head, setHead] = useState(INIT[0].key);
  const [op, setOp] = useState("insertFirst");
  const [value, setValue] = useState("5");
  const [pos, setPos] = useState("2");

  const frame = stepper.frame;
  const view = frame?.state ?? { nodes, head };
  const hl = frame?.highlights ?? {};
  const ptr = frame?.pointers ?? {};

  const run = () => {
    const v = Number.isNaN(parseInt(value, 10)) ? 0 : parseInt(value, 10);
    const p = Number.isNaN(parseInt(pos, 10)) ? 0 : parseInt(pos, 10);
    let frames, commit;
    switch (op) {
      case "insertFirst":
        frames = stepsInsertFirst(nodes, head, v);
        commit = commitInsertFirst(nodes, head, v);
        break;
      case "append":
        frames = stepsAppend(nodes, head, v);
        commit = commitAppend(nodes, head, v);
        break;
      case "insertAtPos":
        frames = stepsInsertAtPosition(nodes, head, v, p);
        if (!frames[frames.length - 1].error) commit = commitInsertAtPos(nodes, head, v, p);
        break;
      case "deleteFirst":
        frames = stepsDeleteFirst(nodes, head);
        commit = commitDeleteFirst(nodes, head);
        break;
      case "deleteLast":
        frames = stepsDeleteLast(nodes, head);
        commit = commitDeleteLast(nodes, head);
        break;
      case "deleteAtPos":
        frames = stepsDeleteAtPosition(nodes, head, p);
        if (!frames[frames.length - 1].error) commit = commitDeleteAtPos(nodes, head, p);
        break;
      case "traverseF":
        frames = stepsTraverseForward(nodes, head);
        break;
      case "traverseB":
        frames = stepsTraverseBackward(nodes, head);
        break;
    }
    if (commit) {
      setNodes(commit[0]);
      setHead(commit[1]);
    }
    stepper.run(frames, true);
  };

  const orderKeys = order(view.nodes, view.head);
  const map = new Map(view.nodes.map((n) => [n.key, n]));
  const ordered = orderKeys.map((k) => map.get(k));
  const floating = view.nodes.filter((n) => !orderKeys.includes(n.key));
  const addrOf = (key) => (key ? map.get(key)?.addr ?? "?" : "null");

  const showValue = ["insertFirst", "append", "insertAtPos"].includes(op);
  const showPos = ["insertAtPos", "deleteAtPos"].includes(op);

  return (
    <PageShell
      icon={<DllIcon />}
      title="Doubly Linked List"
      description={
        "Every node carries two pointers — prev and next (Doubly Linked List session). That makes traversal bidirectional and deletions easier, at the cost of one extra pointer per node. The animations below follow the session's code line by line."
      }
      chips={
        <>
          <ComplexityPill label="O(1)" />
          <span className="text-xs text-slate-500">insert first</span>
          <ComplexityPill label="O(n)" />
          <span className="text-xs text-slate-500">append · insert/delete at position</span>
        </>
      }
      codeTitle="Doubly linked list — session code"
      code={CODE}
      activeLine={frame?.codeLine ?? -1}
      notes={
        <NoteCard title="Cost at a glance">
          Insert first <b>O(1)</b> — head is already known. Append <b>O(n)</b> — walk to the last node. Insert at
          position <b>O(n)</b> — walk to the node before it. Compared with a singly list, delete-last is easier because
          each node knows its predecessor.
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
          {showPos && (
            <Field label="Position">
              <input className={inputCls} type="number" value={pos} onChange={(e) => setPos(e.target.value)} />
            </Field>
          )}
          <button
            onClick={run}
            className="rounded-xl bg-gradient-to-r from-flare-400 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(232,121,249,0.8)] transition hover:brightness-110 active:scale-95"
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
          <EmptyHint>The list is empty — insert a node to begin.</EmptyHint>
        ) : (
          <>
            <div className="overflow-x-auto pb-10 pt-10">
              <div className="flex min-w-max items-center px-2">
                <AnimatePresence initial={false}>
                  {ordered.map((node, idx) => (
                    <div key={node.key} className="flex items-center">
                      <DllNode
                        node={node}
                        role={hl[node.key]}
                        pointer={ptr.current === node.key ? "current" : null}
                        isHead={view.head === node.key}
                        prevLabel={addrOf(node.prev)}
                        nextLabel={addrOf(node.next)}
                      />
                      {idx < ordered.length - 1 ? <DoubleArrow /> : <EndCap />}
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
                      <DllNode
                        key={node.key}
                        node={node}
                        role={hl[node.key]}
                        pointer={ptr.newNode === node.key ? "newNode" : null}
                        prevLabel={addrOf(node.prev)}
                        nextLabel={addrOf(node.next)}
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
            {frame.message.includes("Backward") || frame.message.includes("back") ? "backward:" : "forward:"}{" "}
            <span className="text-mint-300">{frame.aux.out.join(" ⇄ ") || "—"}</span>
          </div>
        )}
      </div>

      <Narration message={frame?.message} error={frame?.error} />
      <Controls stepper={stepper} />
    </PageShell>
  );
}

function EndCap() {
  return <span className="ml-2 font-mono text-[10px] text-slate-500">null</span>;
}

function DllIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2.5" y="9" width="6" height="6" rx="1.2" />
      <rect x="14.5" y="9" width="6" height="6" rx="1.2" />
      <path d="M8.5 11h6M14.5 13h-6" strokeLinecap="round" />
    </svg>
  );
}
