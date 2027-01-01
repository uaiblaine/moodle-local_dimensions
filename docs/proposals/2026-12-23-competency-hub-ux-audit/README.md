# Competency hub workspace: UX and UI audit (2026-12-23)

Status: a proposal for the owner to approve. Nothing is implemented. It covers the framework
administration part of the hub in its new views (Tree, Map, Both). Learning plan templates are out.

| File | What it holds |
|---|---|
| `README.md` | the owner's points, confirmed or refuted; the findings; the click paths; what n8n lends |
| `inventory.md` | every surface: what it shows, its weight today, the reading order it should have |
| `parity.md` | the classic view's actions against the new view's, with file and line on both sides |
| `plan.md` | the stages, their gates, and the decisions that are the owner's |
| `react-flow.md` | the second round: what React Flow's catalogue adds, arrangements, relating by connector, long lists |
| `s9-arrangements.md` | the design of S9, with the decisions on the objections to it: large and far, the board by domain, one branch alone and the network |
| `s10-simulation.md` | the design of S10 as it was built: what a mark says, what follows, and what is shown of it |
| `react-migration.md` | what moves to React now that only 5.3 and later count, what stays core's, and why |
| `prototype/` | the interactive prototype's sources and build script (`dist/` is built, not kept) |
| `captures/` | the pages as they were on 2026-12-23 |
| `canvas/` | the twenty boards (`project/`), their pictures (`png/`) and the scripts that write them (`parts.mjs`, `build.py`, `boards.py`) |
| `seed/` | the demonstration data's script |

The boards are on a canvas of their own: <https://claude.ai/artifact/BWgxkdSY2jMLGr1wt7Vzmc>. The prototype, with eight guided
starts on sample data: <https://claude.ai/artifact/MGkbYKq2UYF2oozGVEZGGv>.

**How it was measured.** m503b, local_dimensions 2026100557, theme_dimensions 2026100718, 1440 by 900,
Portuguese, on 2026-12-23. Three frameworks: HUBUX (43 competencies, three levels, rules, relations, colours,
six courses, three plan templates), `chipcheck` (3) and S0LOAD (2,008). A reader is a plain user in the HUBUX
category. Code is read at `origin/main` 2026100558, which differs from the installed version by the React Flow
13.1.0 update only. Line numbers are that tree's.

## 1. The owner's points

| # | The point | Verdict | Evidence |
|---|---|---|---|
| 1 | Everything has the same weight | **Confirmed** | The panel of one competency shows 50 pieces of text. 34 of them are 14 px at weight 400. Its seven section titles are 13 px, smaller than the values under them (capture 02) |
| 2 | One must click the check mark to get the actions | **Confirmed in effect, with another cause** | Hovering a card shows an empty check box and nothing else (capture 03), so the box looks like the way in. The menu button is drawn only on the card already selected (`Nodes.tsx:332`). The box leads to a second set of actions, the dock (capture 05) |
| 3 | The panel cannot be resized or hidden | **Confirmed** | 400 px, fixed (`styles.css:9376`). The one splitter is between tree and map, in Both only (`Hub.tsx:3454`) |
| 4 | "Where it is used" opens nothing | **Confirmed, with a partial way round** | The three counts are plain text in boxes that look like buttons (`Panel.tsx:427-431`). A "See usage" disclosure under them lists the names. It lacks what the classic lists show: columns, the template's status, the course of an activity by name (captures 06 and 11) |
| 5 | The Design System is not applied in full | **Confirmed, mostly in the bars** | Section 3, U14 to U19. Menus, the lens switch and the dock's buttons do follow it |
| 6 | A node should show its actions on hover, more on click, and edit on a double click | **Confirmed as missing** | No hover action, no double click, no right click: `Hub.tsx`, `Nodes.tsx` and `Outline.tsx` handle none of these events |
| 7 | Actions repeat, and reading is mixed with acting | **Confirmed** | With one competency selected in Both, "Edit" can be reached from five places at once: the row's menu, the card's menu, the panel's button, the panel's "More actions" and the command palette. The first two and the fourth are the same menu, three times on screen |
| 8 | The Tree has no drag and drop | **Confirmed** | The classic tree has it (`structure.js:1145-1300`); no drag handler exists in `js/esm/src/hubv2/`, and the map sets `nodesDraggable={false}` (`Hub.tsx:3510`). Decision H6 of November held it back until the command paths existed. They do now |

## 2. The idea in one paragraph

**The tree and the map find, the node acts, the panel reads.** Every action has one home: the node's own
toolbar, with its full menu behind the last button. Hover shows three actions, a click pins the toolbar with two
more, a double click edits. The panel holds no action. It answers, in this order: what is it, where is it used,
how is it completed, what does it say, what is it related to. Everything else is folded with its value in view.

## 3. Findings

Severity: **high** stops or misleads a task, **medium** slows it on every use, **low** is polish.
"Board" is the mockup that answers it; "stage" is in `plan.md`.

### Finding things

| Id | Finding | Evidence | Severity | Proposal | Board, stage |
|---|---|---|---|---|---|
| U1 | The tree cuts names it has room for. All nine rows of HUBUX were cut, "Avaliação" among them. In S0LOAD ten rows in a row read "Competency …" | The meta shrinks 100 times faster than the name (`styles.css:9276`), not before it, so the name still loses 1 or 2 px and gets an ellipsis. "Avaliação" had 60 px for 61. The rule's own comment says the opposite. Captures 02, 12 | high | The name does not shrink while any meta is drawn. Default width 360 px, not 264 | 1, 10; S0, S3 |
| U2 | The work starts at half the screen | The workspace's top edge was at 436 to 468 px of 900, under the page title, the administration's row, the context bar, the tabs and the framework line (capture 01) | high | One bar holds context, framework, search, views and tools: the top edge at about 170 px. A button expands the workspace over the page | 1; S5 |
| U3 | The panel's actions are off the screen | "Actions" starts at 737 px inside a panel 733 px tall; the page is 1,083 px long, 1,420 with the usage open | high | The panel holds no action; its length halves | 1, 4; S1, S2 |
| U4 | Colour says two things | The current row and the picked rows have the same green ground; only a 1 px edge tells them apart. The panel then describes a competency that the dock will not touch (capture 05) | high | Current: a strong edge. Picked: a filled box and a paler ground. With any picked, the panel lists the picked ones | 5; S6 |
| U5 | The map repeats what its column says | Each card's second line is the level's term, already the column's heading. All the tiles carry the same icon | medium | The second line is the ID number and the marks (rule, relations). The tile becomes a colour band, which gives 36 px back to the name | 1; S4 |
| U6 | A rule's label is hidden by the card it belongs to | "Todos os filhos estão…" is drawn under the first child (captures 02, 05) | medium | A mark on the parent; the label only in the Rules lens | 1, 6; S4 |
| U7 | Search results have no ID number | `Search.tsx:196-197`. The field promises "name or ID number", and the classic view shows both | medium | Name, ID number and path, as the palette does | 13; S5 |

### Acting

| Id | Finding | Evidence | Severity | Proposal | Board, stage |
|---|---|---|---|---|---|
| U8 | Every action costs a selection first | Section 4. Three clicks for "Edit" on the map | high | Toolbar on hover, pinned on click; double click edits | 2; S1 |
| U9 | The menu holds near twins | 13 items: "Add child" and "New first child", "Move to…" and "Pick the new parent on the map" (capture 04). It is 453 px tall and covers the bar | medium | 11 items: one "Add child", and picking on the map lives inside "Move to…" | 2; S1 |
| U10 | No drag and drop in the tree, and no way to name a position | Point 8. `MoveDialog.tsx` picks a parent only. From second to tenth place takes 17 clicks, or eight presses of Alt+Down | high | The whole row drags, as in core's course index; "Move to…" gains a Position field, the keyboard's equal | 3; S3 |
| U11 | The menu button is under the smallest target | 23 by 23 px on screen in a map drawn at 0.9 (WCAG 2.2, 2.5.8 asks for 24) | medium | 28 px in the node's toolbar, which keeps its size at any zoom | 2; S1 |

### Reading

| Id | Finding | Evidence | Severity | Proposal | Board, stage |
|---|---|---|---|---|---|
| U12 | A reader is told 0 where the answer is "you may not see" | Capture 13: 0 templates, 0 courses, 0 activities for a competency that four courses use. The counts cover only the courses the viewer manages (`helper.php:3030-3058`) and are drawn as totals | high | Say that the viewer has no access to the usage. The server says which case it is | 9; S2 |
| U13 | Empty values take as much room as real ones | "Tag 2 -", "Type -", "Colour Not set" each hold a row | low | An empty value is not drawn; the folded line says "Not set" once | 1; S2 |

### Design System

| Id | Finding | Evidence | Severity | Proposal | Board, stage |
|---|---|---|---|---|---|
| U14 | The workspace's bar is not a bar | Heights 31, 31, 31 and 40 px on two loose lines; the search field has radius 4 | medium | One line of 40 px controls (`filter-bar.md`, D43) | 1; S5 |
| U15 | The count covers the word it counts | "29" and "4016" sit on "Verificar" (captures 02, 12). The loud counter is for an icon button (`counter.md`) | medium | A quiet count after the word | 1; S0 |
| U16 | Section titles are off the scale's use | 13 px at 700, a size kept for chips and panel options (`tokens.md`) | low | The eyebrow label, 12 px at 600 | 1; S2 |
| U17 | Spacing and shadows of their own | Paddings of 10, 14, 15 and 18 px in seven rules; six shadows written by hand instead of the elevation tokens; 14 focus rings of fixed width | low | The scales, held by the plugin's ratchet test | S4 |
| U18 | The map's controls are React Flow's | 32 px squares with radius 0, beside capsules everywhere else | low | A canvas toolbar (proposed D204) | 1; S4 |
| U19 | Two names for one thing in Portuguese, and capitals in the title | "Central de Competências" is not sentence case. "Árvore" on the switch, "Mostrar o outline" in the palette (`lang/pt_br:803,805`). "Referenciadas", "Relacionadas" and "Relações" for the same relation | medium | One term each; the owner picks the second | S0 |

### Other widths and modes

| Id | Finding | Evidence | Severity | Proposal | Board, stage |
|---|---|---|---|---|---|
| U20 | On a phone the three panes stack | At 390 px the workspace is 2,314 px long and the actions start near 1,980 (capture 14). 110 px of keyboard hints show on a touch screen | high | Tree or Map, one at a time; the details in a bottom sheet | 11; S7 |
| U21 | The dock covers the zoom buttons and the tree's last rows | Capture 05 | medium | The canvas toolbar moves above the dock; the panes gain the dock's height as padding | 5; S6 |
| U22 | Dark mode works, but selection fades | Checked by setting `data-bs-theme` in the page. The tint is `rgb(0, 14, 0)` on a dark ground, so current and picked rows look like holes (capture 16) | medium | The edge carries the state, in both modes | 12; S6 |
| U23 | The appearance of several is set blind | The dialogue shows a bare ratio, and only when both colours are set (`BulkDialogs.tsx:200-217`). A text colour changed alone meets a different background in each competency, and nothing measures it | medium | The form's contrast panel, measuring each competency as it would be saved, with a suggestion that serves all | 18; S6 |
| U24 | A framework's own actions are hard to find | They are in the menu of the tree's or map's first item, shown on hover or once it is selected; the list that changes framework offers none. Found by the owner on the first boards too | high | A menu always in sight beside the framework's name; edit and hide on each row of the list | 20; S5 |
| U25 | In Portuguese the form's behaviour section is called "Aparência" and its appearance section "Visual" | `lang/pt_br/local_dimensions.php:674-675`. The names are written to the site when it is installed, so new words reach new sites only | low | "Comportamento" and "Aparência"; an existing site renames its own | 19; S0 |
| U26 | Labels break inside words beside the contrast panel | "Backgr / ound / colour" in the form at 800 px, seen on m503b | low | Labels above their fields in that section | 19; R1 |

The decisions of November that this audit changes are listed in `plan.md`, section 3.

## 4. Click paths

Mouse only, view Both, nothing selected, the competency in sight. "Now" was walked on the page or read from
the registry (`commands.ts`); "proposed" is counted on the boards.

| Job (November's list) | Task | Classic | Now | Proposed | Where a person hesitates now |
|---|---|---|---|---|---|
| J1 Author | Edit one | 2 | 3, or 2 and a scroll | 1 (double click) | nothing on the card says it can be edited |
| J1 | Add a child | 2 | 3, or 2 and a scroll | 1 | two menu items add a child |
| J2 Restructure | Swap with the next sibling | 1 drag | 3 | 1 drag | |
| J2 | From second to tenth place | 1 drag, or 4 with the dialogue | 17 | 1 drag, or 4 with the dialogue | the menu closes at each step |
| J2 | Under another parent | 1 drag | 5 | 1 drag | two "move" items, one of them a mode |
| J3 Rules | Set the rule | 2 | 3 | 2 | the panel shows the rule and does not say where to change it |
| J4 Relate | Relate to another | 2 | 3 | 2 | as above |
| J5 Audit | List the unused ones | none | 1 | 1 | the list repeats one sentence 29 times (capture 08) |
| J6 Impact | Which courses use it? | 2 | 2, all three lists at once | 2, the list asked for | the boxes look like buttons and are not |
| J7 Appearance | Same colour for three | none | 4 and the dialogue | 4 and the dialogue | the panel shows a fourth competency |
| J8 Framework | Export this one | 3 or more | 3 | 2 | the menu is on the root, often out of sight |
| J8 | See which frameworks are hidden, and their size | 1 | 1, without the size | 1 | |
| J9 Show others | Copy a link to one | none | the address bar | the address bar | no change |
| J10 Evidence policy | Read it | none | a scroll of 819 px | in view, folded | |

## 5. What appears only after something else

| What | Appears after | Proposed |
|---|---|---|
| The node's menu button | the node is selected | on hover, and on keyboard focus |
| The check box on a card | hover, focus, or any pick | the same, with the toolbar beside it |
| The dock | a pick | the same |
| The lists of use | opening "See usage" | a press on the number |
| "Expand all" with the map alone | opening the palette | in the canvas toolbar |
| The map's level names button | the map is panned to its first column | in the framework's menu |

## 6. What n8n lends, and what it does not

| n8n | Here | Why |
|---|---|---|
| Actions above the node on hover | **Take** | It answers points 2, 6 and 7 at once |
| Double click opens the node | **Take** | It opens the edit form |
| Right click for the full menu, keys beside the items | **Take** | The menu exists; only the gesture is missing |
| A side panel one can widen or close | **Take** | Point 3 |
| Canvas tools grouped in a corner | **Take** | Zoom, fit, minimap, expand all |
| Pill-shaped bars and round buttons | Leave | The Design System has no pill on a control |
| Free placement of nodes | Leave | A competency's place is its parent and its order. A saved position would mean nothing, and would need a table |
| Drawing a line from node to node | **Take**, for relations | A mode of its own, "Relate" (`react-flow.md`, section 3). For the hierarchy it is a second choice on the same bar |
| A "+" at the end of the output | Leave | That edge already opens the children; two controls would compete |
| Run, pause, execution data | Leave | Nothing runs here |

## 7. What the second reading changed

A fresh critic, who had not drawn the boards, read all of them against the owner's criteria and the Design
System. Twenty findings; these changed the design and not only the drawing:

- Hovered and picked had the same ground. Picked is now a filled box and an outline, with no ground.
- The toolbar jumped from the card's end to its start between hover and click. It is now anchored at the start.
- "Enter again" was to edit. One key now does it always: Alt+Enter.
- The checker had lost its actions. A row now leads to the node, whose toolbar holds the action that solves it.
- One icon stood for the rule, the checker and an action; another for the map, the root and the minimap. Each now
  has its own.
- The lens used the selection's green. It now uses the information tone.
- Adding at the top level had no visible place. The framework's row keeps a "+" at rest.

The four boards of the second round and the prototype had a reading of their own. Fifteen findings; these mattered most:

- The rules' simulation ignored the rule's outcome. Only "Complete" counts one level up (`react-flow.md`, section 5).
- An older relation could be undone on the map by mouse only. Choosing its two competencies now opens its line.
- The board by domain claimed 43 competencies and drew 37. It draws them all.
- Two gestures were drawn as one on the relating board. It now has one picture for each.

## 8. Not verified

- A screen reader, right to left, and a real touch screen.
- The dialogues' insides: both views open the same ones.
- Dark mode through the user's own setting: it was forced in the page, not saved.
- Times. The machine was loaded by other sessions (load average 60 to 90), so no speed is quoted.
- The tree's focus ring drew green and the map's blue on the same theme (captures 13 and 05), though both rules
  read the same token. The cause was not traced.
