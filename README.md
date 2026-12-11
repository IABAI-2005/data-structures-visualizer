# 🧪 DSA Lab — Data Structures Visualizer

An interactive, animated web application that brings the **CSC313 Data Structures** course to life. Every data
structure from the lectures and sections is implemented as a live visualizer: pick an operation like *insert* or
*delete*, press play, and watch the algorithm execute step by step with plain-language narration and highlighted
pseudocode.

Built for the course taught at the **Faculty of Artificial Intelligence, Delta University for Science & Technology**.

## ✨ What's inside

| Visualizer | Operations |
| --- | --- |
| **Array** | insert at index · delete at index · linear search · traverse · max / min / sum · bubble sort · merge — with contiguous memory addresses and shift animations |
| **Singly Linked List** | insert first (O(1)) · insert at end · insert after a value · delete by value · search · traverse — nodes show `data \| next` with real pointer rewiring |
| **Doubly Linked List** | insertFirst · append · insertAtPosition · deleteFirst · deleteLast · deleteAtPosition · forward & backward traversal — `prev ⇄ next` double arrows |
| **Stack** | push · pop · peek · display · overflow & underflow · reverse-a-string demo (array implementation, `top` index) |
| **Queue** | enqueue · dequeue · display · front/rear indices · merge-two-queues demo |
| **Algorithms** | bubble sort (animated bars) · linear search · binary search with `low / mid / high` pointers |

Every operation generates a sequence of **frames**: each frame highlights the exact cells/nodes involved, shows a
narration line explaining *why*, and highlights the matching pseudocode line from the lecture slides. You control the
playback: play/pause, step forward/back, scrub, and 0.5×–2× speed.

Also included: a Big-O reference section (O(1) → O(n²)) with the examples given in Lecture 4.

## 🛠 Tech stack

- [React 18](https://react.dev) + [Vite](https://vitejs.dev)
- [Tailwind CSS 4](https://tailwindcss.com) for the design system
- [Framer Motion](https://motion.dev) for layout & step animations
- Zero backend — all algorithms run client-side in plain JavaScript

## 🚀 Run it locally

```bash
npm install
npm run dev      # dev server at http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the production build
```

## 🌐 Live demo

Deployed on GitHub Pages: `https://iabai-2005.github.io/data-structures-visualizer/`

## 📚 Course coverage

The visualizers follow the actual algorithms taught in the course files: array insertion/deletion by shifting,
the linked-list insertion-at-beginning and delete-node walks (Lecture 4), the doubly linked list session code
(`insertFirst` / `append` / `insertAtPosition`), the array-based stack with `top` index and overflow checks
(Lecture 5 + Section 5), and the FIFO queue with `front`/`rear` (Queue section) — including the reverse-a-string
and merge-two-queues problem-solving examples.

---

Crafted by [IABAI-2005](https://github.com/IABAI-2005) · CSC313 — Data Structures
