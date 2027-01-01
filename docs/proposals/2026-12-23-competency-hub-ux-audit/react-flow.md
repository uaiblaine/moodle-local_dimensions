# React Flow: what the catalogue can add to the hub (2026-12-23)

Asked by the owner after the first round: look through React Flow's catalogue for what else can help, the
arrangement of the nodes and a way to relate competencies by dragging connectors in particular.

Read on 2026-12-23: the examples, the components, the layouting guide, the API reference and the 13.x changes on
reactflow.dev, for version 13.1.0, the one the plugin ships. The parts marked "tried" run in the prototype, which
is built on that same version: <https://claude.ai/artifact/MGkbYKq2UYF2oozGVEZGGv>.

**Pro.** Some examples are for subscribers: auto layout, expand and collapse, position animation, helper lines, undo,
copy and paste, edge routing, editable edges. Their code is not used here. Where the idea helps, the prototype has its
own small version.

## 1. What to add

| Feature of the library | What it gives the hub | State | Stage |
|---|---|---|---|
| **Node Toolbar** (`NodeToolbar`) | The hover and click toolbar of D202. It does not shrink with the zoom, which fixes U11 without code of our own | tried | S1 |
| **Handles and connections**, `connectionMode` loose, `isValidConnection`, a custom connection line | **Relate by dragging** from one card to another. The whole card is the target, so a hand needs no aim | tried | S8 |
| **Add node on edge drop** (`onConnectEnd`) | A connector dropped on nothing opens a search: the way to relate to a competency in a closed branch, or not loaded | tried | S8 |
| **Touch device** (tap one, tap the other) | Relating without a drag, by touch and by click. The keyboard's version is ours: the library's guide describes none | tried by click and by keyboard | S8 |
| **Edge Toolbar** (`EdgeToolbar`) | A press on a relation's line shows both names and "Undo relation" | tried | S8 |
| **Floating edges** | A relation leaves each card on the side that faces the other. Two cards of one column are joined by an arc beside it, kept in the gap when another column follows, so it does not run behind the cards between them. A line across columns still can | tried | S8 |
| **Preventing cycles** (`isValidConnection`) | "Change parent" by connector: from a child to its new parent, refused where it would make a circle, asked first where a rule would be erased | tried | S8 |
| **Layout** | Four arrangements, section 2 | tried | S9 |
| **Node position animation** (idea only) | Cards glide to their new place, their edges with them, so one can follow what moved. Off for reduced motion | tried | S9 |
| **Contextual zoom** | From afar a card keeps only its name, then only its colour, and the first level's names stay readable. Built: all of the card from 62 %, its name from 34, its colour under it; what a step does not show is not in the page, since hiding it saves nothing | built in `2026100584` | S9 |
| **Sub flows and labelled groups** (idea only) | The frame around each domain in the board arrangement | tried | S9 |
| **Selection by rectangle** (`selectionOnDrag`, `onSelectionEnd`) | Pick many by area, for the bulk dock: a tool on the canvas toolbar, or Shift and drag | tried | S6 |
| **Viewport portal** (`ViewportPortal`) | The level headings move with the drawing. Today the plugin keeps them in step by hand (`ColumnHeads.tsx`, 139 lines) | tried | S4 |
| **Node search**, `setCenter` with a duration | A result opens its branch and the view travels to it | tried | S5 |
| **Focus on a branch** (I4 of November; `fitView`) | "Show only this branch", with a chip to come back | tried | S9 |
| **Computing flows** | **Simulating a rule**: mark children as proficient, watch the points add up, and see what the rule's outcome does then (section 5). Nothing is saved | tried | S10 |
| **Only visible elements** (`onlyRenderVisibleElements`) | Large frameworks draw only what is in view. The guide warns it costs something in small ones. The prototype turned it on above 220 cards. Built above 200, with each card's size and the ends of its lines told beforehand (`measured`, `handles`), or the library makes every card once to measure it, and with `dragging` on those that must stay in the page. Both are details of 13.1.0 | built in `2026100584` | S9 |

## 2. Arrangements

What stands is in `s9-arrangements.md`, the design of S9. It settles two things of this section otherwise: the network is laid in columns by how many
steps a competency is from its most related one, since forces ran 28 to 47 % of the lines under a card and columns run none; and top down is out.

All four are calculated from the tree. No position is saved, so no table is needed, and everybody sees the same drawing.

| Arrangement | Good for | Not good for | Recommendation |
|---|---|---|---|
| **Columns** (today's) | Editing. Levels are columns, names read across | Seeing everything: HUBUX with every branch open is 2,700 px tall | Stays the default |
| **Board by domain** | Seeing the whole framework at once: the 43 competencies of HUBUX fit one screen at 65 % (1,416 by 602 px). Comparing domains, finding thin ones | Large frameworks: the prototype stops opening every branch at 260 competencies, a guess that S9 answers with 500, read by whole levels; relations, whose lines would cross everything | **Add** |
| **Network of relations** | Seeing who relates to whom, whatever the domain. Shows only competencies that have a relation | Reading the hierarchy | **Add**, reached from the Relations lens too |
| **Top down** | Showing a small framework to other people, as an organisation chart | Editing: two levels of HUBUX are 4,100 px wide, three are 6,400 | **Left out** (`s9-arrangements.md`): the board answers the same need on one screen |

**No layout library.** The guide compares dagre (about 40 KB), d3-hierarchy (15 KB), d3-force (16 KB) and ELK (1.4 MB,
asynchronous). The plugin's own `layoutTree()` is 40 lines and places equal cards of one tree exactly; the top-down
arrangement is the same function with its axes swapped; the board is a list per domain. Only the network needs forces,
and for some dozens of cards a fixed number of steps from a fixed start does it, without jitter and with the same result
at every visit. The plugin's whole bundle is 458 KB today; ELK alone is three times that.

**Free placement: tried in thought, left out.** A competency's place is its parent and its order. A place chosen by hand
would say nothing, would have to be saved for each person or for all, and would need a table. If one wants a clean
picture to show, the arrangements do it.

## 3. Relating by connector

**Where it lives.** "Relate" on the canvas toolbar, or "Relate on the map" in a card's menu, which starts from that
card. A bar at the top of the map says what a drag does, and "Done" or Escape ends it. It is a mode on purpose: outside
it a press on a card selects, and the connectors would be one more thing on every card.

| Step | Mouse | Touch, or a click at a time | Keyboard |
|---|---|---|---|
| Start | press on a card and drag | tap the first | the arrows, then Enter |
| Aim | cards that cannot be related fade; the one under the pointer turns green, or red with the reason | the same | the arrows |
| End | release on the other card | tap the second | Enter |
| Not on the map | release on nothing: a search opens | the same search, from the menu | the same |
| Undo the last one | "Undo" in the toast | the same | Ctrl+Z |
| Undo an older one | press its line, then "Undo relation" | the same | choose the two as if to relate them: the line opens with "Undo relation" in focus |

**What core allows.** A relation joins two competencies of one framework, has no direction and is stored once
(`related_competency::get_relation()`). `core_competency_add_related_competency` and its opposite are enough. There is
no order and no kind of relation, so the line has no arrow and no label.

**A relation to a closed branch is still drawn**, dotted, to the nearest card on the map. Today it vanishes. Pressing it
offers to open the branches.

**"Change parent" is the same gesture with another meaning**, so it is a second choice on the same bar and never the
default. It brings the map what the tree's drag gives the tree. O5 said "not now" to dragging cards on the map, because
a dropped card's place would be ambiguous; a connector from child to parent is not. It moves the competency, so it uses
core's move service and asks first where a rule would be erased.

**One thing in the prototype I would not build:** in "Change parent", a parent's connector dropped on nothing creates a
child. The same drop opens a search in "Relate", and the card's "+" already adds a child. It is there to be tried.

## 4. Lists of courses, activities and plan templates

The owner: up to five open below, more than five open in a window. **Agreed, with one condition:** the button must say
which one it is before the press, or the same kind of control would behave in two ways.

- Up to five: a chevron down. The list opens under the numbers.
- More than five: a window's icon, and "opens in a window" for a screen reader (`aria-haspopup="dialog"`).
- The window holds the three lists as tabs, whatever their sizes, so a person who came for the courses can look at the
  activities without going back. It has a search, a sortable first column and the classic columns.
- The alternative, five below with "show all 38", was set aside: five of thirty-eight in no useful order answer
  nothing, and it adds a press to reach the rest.

The counts come from the server, so the choice is known before anything is read. The list itself is read on the press.

## 5. Simulating a rule

Core does nothing more than its outcome says once a rule is met (`api::apply_competency_rules_from_usercompetency()`,
`competency/classes/api.php`):

| Outcome of the rule | What a met rule does | Counts for the level above |
|---|---|---|
| Complete | gives the scale's default value to whoever has no rating yet, and nothing to anybody else | only when that value is proficient |
| Recommend | adds an evidence and asks for a review | no, until a person rates it |
| Evidence | adds an evidence | no |
| None | nothing: the rule is not even read | no |

So the simulation climbs only through "Complete" with a default value that is proficient (`scalefacts.givenBy()`), and the card says first which outcome it reached, since the end of its line is what is cut:
"Completes · 5 of 5 points", "Asks for a review · 3 of 3 children". Any competency can be marked by hand, as a person would rate it, but one its rule completes at that moment. The panel has the outcome in words,
under how the competency is completed. Built in `2026100587`: `s10-simulation.md`.

## 6. Looked at and left out

| Feature | Why not |
|---|---|
| Reconnecting an edge by its end | The child's own connector does the same, and both would sit on the same point |
| Proximity connect | Relates by moving a card near another; cards do not move freely here |
| Connection limit, multi connection line, delete middle node | Rules for flows, not for a hierarchy |
| Helper lines, snap to grid, node resizer, rotatable node, shapes | For drawings whose places are free |
| Collaborative editing | Needs a server for live sessions |
| Copy and paste | Core has no copy of a branch; pasting a list of names (I17) is a better first step |
| Undo and redo as a history | Only the last change is undone, by the opposite call. A move that erased a rule cannot be |
| Edge routing around cards | A subscriber's example with a large library; arcs beside the column answer the common case, and a pressed line comes to the front |
| Lasso, eraser, freehand | A whiteboard's tools |
| Download as an image | Useful to show a framework to others (J9), and needs one more library. **Asked in O19** |
| React Flow UI components | Built on Tailwind and shadcn; the hub follows the Design System |

## 7. What it costs

- The shipped module exports 19 names (`js/esm/vendor/xyflow/README.md`). These stages add `NodeToolbar`, `EdgeToolbar`,
  `ViewportPortal`, `ConnectionMode`, `useConnection`, `useInternalNode`, `useUpdateNodeInternals` and `useViewport`.
  They are in the library already; the module grows by the parts now dropped as unused, to be measured in S1.
- From 13 on the library follows the system's colour scheme by itself, and paints a dark ground on a light page. The
  prototype met this at once. The plugin already avoids it by not shipping the library's stylesheet.
- Handles must be measured again when a mode shows or hides them (`useUpdateNodeInternals`).

## 8. Not verified

- A real touch screen and a screen reader. The keyboard was driven by script and by key presses: selecting, editing, ordering, picking,
  the menu, relating two competencies and undoing an older relation all work without a mouse, with one Tab stop in the tree.
- Speed. The prototype opens 2,008 generated competencies and travels to one of them; no time was measured, because
  the machine was busy.
- Shift and drag with a real keyboard: the area tool, which runs the same code, was tried by mouse.
- The rules' simulation against core: the prototype has its own arithmetic. S10 checks it with a shared table of cases.
