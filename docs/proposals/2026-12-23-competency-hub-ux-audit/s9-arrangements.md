# S9 of the Competency hub: Arrange

The design of the stage, with every decision taken on it as it stands. Parts 1 (`2026100584`) and 2 (`2026100585`) are built and told as built; of part 3
(`2026100586`) the service, the layout of the network, sections 10 and 11 are built, and the network on the map is not. Where a picture and the text differ the numbers here are the ones measured on the pictures, in Outfit, with HUBUX's 43 names in Portuguese.

Files without a folder are in `js/esm/src/hubv2/`; class names lose their prefix `local-dimensions-hubv2-`. "Card" is an item of the map, "row" one of
the tree or of the board, "domain" a competency of the first level, "the current one" what the panel describes, "led to" what a search, F8, a name of
the panel, *Go to* or an address does. "Map's pixels" are those of a map at 100 %.

## 1. What shapes the rest

1. **A place is a box.** Whoever asks where a card is reads how large it is from the same box. Two cards are of one column where they end at one edge.
2. **What the map draws is its own list, and not "what the tree has open".** One pure function, `mapItems()`, answers which items, in which order,
   under which parent; the map's walk, cards, lines and picking read it, and the tree goes on with its own. An arrangement opens nothing in the
   tree; selecting does, since the tree always shows the way to the current one.
3. **The current one is on the map, or the map says why not.** Whoever is led to a competency with no card there is taken to an arrangement that has
   it, and told. One function decides, `viewFor()`, before the focus is asked for.
4. **200 cards is one number, `MANY`** (`mapsize.ts`): past it the map makes only the cards in sight, and nothing glides. Up to it every card is in the
   page, where the page's own search, a screen reader and Behat find it.
5. **The network is laid in columns, not by forces**: by how many steps each is from the most related one of its group. A line then joins one column with
   itself or with the next, so none runs under a card (forces: 28 to 47 % of them did), and everybody sees the same drawing.
6. **No top down.** The board answers its one need, showing a structure to other people, on one screen.

| | Answers | Not for | Kept |
|---|---|---|---|
| **Columns** | where am I, what is under this; editing | seeing all of it at once | the default |
| **Board by domain** | what is there in all, which domain is thin, what a lens says of the whole | who relates to whom | remembered |
| **Network of relations** | who is related to whom, whatever the domain | the hierarchy: no parent is drawn | for the visit |
| **One branch alone**, with any of the three | one part of a large structure | | for the visit |

The tree is the one that always works: whatever the map shows, it stays whole.

| Part | Name | Gate |
|---|---|---|
| **1**, done in `2026100584` | Large and far: sections 2 to 4 | Tier 2 with Behat |
| **2**, done in `2026100585` | Board by domain, its choice kept, the glide, the low window: sections 5 to 9 | Tier 2 with Behat, and `hub_map_test` on both databases |
| **3** | One branch alone, and the network: sections 10 to 12 | Tier 3 with Behat: one reading service |

For all: strings in `lang/en`, `lang/pt_br`, `hub_map::STRINGS` and `strings.ts` in one order; no table, no new preference (one member more in
`local_dimensions_central_display`), no write service; `Hub.tsx` wires and decides nothing; the vendored React Flow is not built again; the Learning
plans tab is not touched.

---

# Part 1. Large and far (built)

## 2. Thousands of cards

- **Boxes** (`layout.ts`, `graph.ts`): `Graph.boxes`. `mirrorLayout()` mirrors each by its own width. `relationline.endEdge()` says what one column is, so
  the board's rows, which end at one edge whatever their indent, get the arc beside them.
- **The view goes first and the focus after it** (`roving.ts`): asked at each frame until the card has a place, then the focus waits for its element.
  Until then it stays on the card it was on, which has to stay in the page.
- **Only what is in sight** (`mapnodes.ts`, `MapCanvas.tsx`): past `MANY` React Flow gets `onlyRenderVisibleElements`, and every node its measured size
  and the ends of its lines (`handles`), or the library makes all of them once to measure them. Those that stay whatever is in sight are said to
  be `dragging`, which the library reads for nothing else that the hub uses. Both are details of 13.1.0, held by a PHPUnit case over its file.
- **What stays**, `keepDrawn()`: the Tab stop, the current one, the one whose menu is open, the first chosen of a mode, the one that had the focus last
  (a held key is still heard there, and a dialogue gives the focus back to it), and any under a finger. They are told so on a small map too: the
  drawing in which it grows past `MANY` lets go of the others.
- **The view goes straight on a large map** (`motion.viewMotion()`): the library's own way to what is far draws back until both ends are seen. The
  one door for every move of it, `travel()` of `useframing.ts`, asks for that, so whoever sends the map somewhere only says where.
- **A crowd of lines is one path** (`crowdOf()`, `LineCrowd.tsx`): over 400 lines only those of the current one, of the first chosen and those being
  written are elements. Those that lead to a closed branch are a second path, fainter. A press goes on by place, so nothing is lost. In the mode every
  relation has its line up to 5,000 (`LINKS_MAX`).
- **The layers are written once** (`maplayers.ts`): frames, the tree's lines, the crowd, the current one's lines, marks, cards.
- **"Open" on a card is what is drawn there**, for its name and its button (`tree.openParents()`). The arrow keys share their walk with the tree still;
  part 2's own walk takes them too.
- **The tree beside it**: past `MANY` rows what is in a row out of sight is laid out as it comes into it (`content-visibility`), but in one with
  a toolbar, whose tooltips hang out of it; the ARIA tree stays whole.

What was measured is in `plan.md`. No test holds a time; Jest holds what makes it.

## 3. Far away

`cardstep.stepOf(zoom)` says what is left of a card, for the cards, the map and the legend. `ZOOM_STEPS` = 1, 0.75, 0.5, 0.4, 0.34, 0.25, 0.2, also on
the canvas as `data-zoomstep`, for what is only another size or shape.

| A card shows | `whole`, from 62 % | `names`, from 34 % | `blocks`, under it |
|---|---|---|---|
| Its name | 0.875 rem / 600, two lines | 10px / zoom, 1.1, two lines; 9px and 1.05 under 40 % | the first level alone: 9px / zoom |
| The line under it | yes | no | no |
| Band | 4 px | 8 px | the card is its colour; without one, an edge of `ink-muted` |
| What opens it | number and chevron | the same, as tall as the card; the number over the chevron under 50 % | in the toolbar at the foot |
| Findings, while the check is open | triangle and number | the triangle, over the card's edge | the triangle, in it |
| Pick box | under the pointer or the focus | the same | a picked one's alone |

- **The number of children stays inside the card**, whose edge is free for the mode's dot. It costs one name of eight on a page of 1366 by 768.
- **What opens a card is never under 24 px wide on the screen, 44 for a finger**, for which it leaves the card at 62 %. Where the card has none it is in
  the current one's toolbar at the map's foot, for a reader as well.
- **A far name** lies over its card and what is free round it: 264 by 96, from 2 before it and 12 over it, 38 short of the next column.
- **A lens by shape**: a strip along the card's foot as long as what it says (`reach`): a third, two thirds or all for the three steps of use; all for a
  rule that can be met, a relation, and use that is only told as yes; dashed for a rule that can never be met; none for what is unused, for what a
  rule only counts, whose edge is twice as wide, and for what the lens does not speak of. The legend's swatches have the same strips and
  edges. The strip is `info-ink` on the first step and `surface` on the two after.
- **The ink on the middle step is black or white by that step's own lightness** (`oklch(from …)` under `@supports`): it is dark in core's dark palette and
  light in the family's, so no token serves both.
- **The toolbar leaves its card** under 50 % for a mouse on a wide page, and under 75 % on a narrow page or for a finger anywhere. On a wide page it stands
  beside the map's own; where the foot gets one line more for it, the whole tree is framed over that (`footroom.ts`).
- **A step takes nothing from under a finger**: a card that one is on shows what it did as that came down, until it is lifted, or a pinch that began on
  its words would stop there. And it leaves the focus of a button or a box it takes off to the card.
- **A low window opens its map on one column**, as a narrow page does: a phone lying down saw the whole tree at 20 %.
- **What a press does is the same at every zoom.**

## 4. With it

A window closed over a phone's keyboard puts the page back where that took it from (`pagekept.ts`); no menu shows keys where there are none.

---

# Part 2. Board by domain (built)

## 5. Where one chooses

**A button in the map's toolbar**, in a group before *Relate*: the icon of the one in force, its word, a chevron; `aria-haspopup="menu"`, named "Map
arrangement: Columns", one stop of the toolbar's walk. `ArrangeButton.tsx` over `Menu.tsx`, closing as `LensButton` does. Its items are
`menuitemradio`: *Columns* (`fa-bars-staggered`), *Board by domain* (`fa-table`), in part 3 *Network of relations* (`fa-circle-nodes`); then *Expand all*
and *Collapse all*, which leave the map's toolbar for it and are hidden where they would show nothing. The tree's own toolbar keeps its two.

- The words of the arrangement and of *Relate* go together, when the toolbar with them has no room, which is measured and by the size of the text
  (`usewords.ts`). Under 330 px the per cent goes too (`CRAMPED`), or a
  manager's toolbar would leave the map.
- By key: the menu, and a command for each that is not in force. On a narrow page, "Arrangement" in View options, on a page with "Back"; *Expand all*
  stays under *Display options* there.
- Every way goes through `runAction()` to one function, `arrangeMap()`.
- With no competency the button is `aria-disabled` and the map is Columns.

**A choice** draws the map in it, with the cards gliding and the view going to where that arrangement was left in this visit, else to its first view. The
current one, the picks, the lens, a mode with its first chosen and the checker's place stay; an open line closes. The focus stays on the button.
Said once: "Board by domain. 43 competencies.", and once the board is read, in a region of its own, what it does not show (`usearrangesaid.ts`). A page
that opens on a stored board says nothing by itself: the note is there to be read.

**Kept** as `structure.arrangement` in `local_dimensions_central_display`, `'columns'` or `'board'`; anything else is none saved. It goes the lens's way:
`hub_map::ARRANGEMENTS` and `clean_display()`, `helper::get_central_prefs()`, `preferences.js` with `CHOSEN_ONLY`, `usearrange.ts`, the metadata's words.
A redraw of the tab carries the whole view (arrangement, branch alone, the network's centre), and what is carried wins over what is stored. Not in
the address.

## 6. The board

**What is on it**: `mapItems(tree, view)` in `mapview.ts`, over `visibleItems(tree, {from, all})`. The board has `all`: every branch that was read, whatever
the tree has open. So nothing closes on it. A branch not read has a button at its row's end, its number and a chevron down, which reads it into the
tree without opening it there; one that was lost has its words and "Try again".

**Reading it** (`boardreads.ts`, `useboardreads.ts`): a level at a time, each when all of it fits under 500 competencies, which the nodes' `childcount`
tells beforehand; else nothing of it, and a note at the map's foot (`MapNote.tsx`): "103 of 2000 competencies here. Open the others one at a time." A thin
domain has to be thin. Where the rows have no button of their own the note says "Press another, and the button that opens it comes here.", and of a board that not even
the least zoom holds that it does not fit. On a narrow or a low map the note folds to "103 of 2000", a button, as soon as the current one's toolbar stands beside it.

- One request of up to 25 calls, one at a time. Each call settles alone: what came is used, what never ran is asked once more.
- **One ledger of what is being read, by parent, for every reader** (a press, the next page, the board, a path): who asks for a branch on its way waits
  for that answer, and a first page never prunes a longer branch unless it was a reload.
- What the board lost is kept by the board, never as an open branch of the tree (`strand()`). It is noted as the reading ends, before the ledger lets go, and stays
  until what was lost comes: a press asks once, and the loss is told once.
- The number of competencies is never less than the tree tells of (`tree.knownCount()`): others add some while a page is open.
- A page that brings nothing new ends the branch for that walk: it is read once more from its start, then left with "Load more".

**Where it all stands** (`boardlayout.ts`, map's pixels):

| | |
|---|---|
| Structure's card | (0, -108), 232 by 72: the root's stop, its actions, *Top-level* |
| Domain i | x = the last frame's end + 36 + 14; card 232 by 72, its name 1 rem / 600 with its ID number |
| Row k | y = 72 + 32 + 54 k, **48 tall**; 18 further in a level, four at the most; all end at the column's end |
| Frame | 14 round; 260 wide, and 244 more for each flowed column |
| A domain of more than 25 rows | flows in columns of 25 inside its frame; none ends on a row whose children would start the next |
| Many domains | up to 8 a line, else `ceil(sqrt(3 n))`; the next line 60 under the tallest frame |
| One domain | the columns are its children, and a note says so |
| Children with none of their own (a flat branch) | one frame, `max(12, ceil(sqrt(2 n)))` rows a column |
| Right to left | `x' = 232 - x - width`, frames too |

**A row**: `radius-md`, no shadow, the name 1 rem / 500 in **two lines** (one cut of 38 in HUBUX, where one line cuts 16), the lens's sign, the findings
and the button of a branch not read at its end, never dropped. 48 and not 56, or HUBUX does not open whole at 1366 by 768.

| | from 62 % | 50 to 62 % | 40 to 50 % | 34 to 40 % | under 34 % |
|---|---|---|---|---|---|
| Row's name | 1 rem / 500, two lines | 9px / zoom, two lines | the same; one with a lens on | one line | none |
| Row's button | yes | yes, from 92 % for a finger | in the toolbar at the foot | the same | the same |

**From far away the band is the frame's head**: a domain's card grows to 256 by 112 (12 before it and 12 over it), over its own card and the 32 px under it,
never over a row; name 9px / zoom in two lines, strip 14 tall, 10 under 25 %. A row's strip: 6 tall and 2 from the foot at `names` from 50 %, 8 and 3 under
it; 14 and 5 at `blocks`.

**Frames** (`BoardFrames.tsx`): lowest layer, `aria-hidden`, `radius-xl`, 1px / zoom in the domain's own colour through `isHexColour()`, `line` where it
has none, and a `line` round it that keeps a dark colour apart from a dark page, as a band has; the ground a `::before` of `surface` at 0.55. No headings and no lines of the hierarchy.

**First view** (`firstview.ts`): the whole from **55 %** up, else 75 % over the current one's domain, with *Fit everything* one press away. It is owed until
the reading ends, or until a hand or a key moves the map. The card of an only domain is in sight with the first column. *Fit everything* shows a board that the least
zoom (20 %) does not hold from its beginning (`toolgroups.beginningView()`).

**A branch opened on it** stays where it is, and goes up alone, by the least, where its first three children would be out of sight (`keynav.underTarget()`).

**What the rest does on it**: an item's toolbar stands at the map's foot at every zoom, beside the map's own on a wide page, and the hover brings none.
Only the current one's and the first chosen's relations have lines, and the legend says so. A mode, the rectangle, the lens and the check work as ever.
What the map does not show, and why, is written on it and not only spoken.

## 7. The keys

| Key | Columns | Board | Network |
|---|---|---|---|
| ↑ ↓ Home End | the walk of what is drawn | down a domain, then the next | a group's columns, then the next group |
| → | opens, or goes to the first child | reads a branch that is not, or goes to the first child | the nearest related one on that side |
| ← | closes, or goes to the parent | goes to the parent | the same, on the other side |
| Page Down, Page Up (new, map only) | the next, the previous domain | the same | the next, the previous group |
| the rest | as today | as today | as today, but those of section 12 |

They stay the tree's own on the board: the way across is in the list of the keys and in the board's description. Page Up from below a domain goes to that
domain first; on a board of one domain the page keys go by its columns. `mapOrder()` answers the map's walk, and whoever falls back on the structure's card falls back on the first of the order. On the network a tie of the side keys goes to the one above, and
the opposite key goes back to where one came from.

## 8. Framing and the glide

`useFraming` gains `shape`, a key of the view; each shape keeps its last view for the visit.

| Left, and come back to | Where it stands |
|---|---|
| at rest, nothing owed | exactly there; *Fit everything* knows whether that is the whole |
| half read, or on its way | where it rested before that; where it never did, its first view |
| moved by a hand, though half read | exactly there |
| another competency made current since | there, moved by the least that shows it |
| no card in sight there any more | the same for the current card |
| a redraw of the tab, narrow page | there, with nothing held, until the board is read on or a hand moves it |

**Columns that come later than the page**, after the board or the outline, open as a board does: whole from 55 %, else at 75 % over the current card
(`firstview.lateView()`). **Who is led to a card** in sight finds the map as it was; else it comes in by the least, and only from under 34 % is the map
made larger (`leadAim()`).

**The glide** (`glide.ts`, `useglide.ts`): for every change of places, eased, 320 ms for an arrangement and 200 for the rest. A new card starts where the
nearest above it that was drawn stood, under the others until it is in place; one that goes, goes at once. The hierarchy's lines are on their cards at
each frame; relations' lines and frames wait for the end.

- **One clock** for the cards and the view, drawn in one frame. While it runs the map goes by it alone, and a way React Flow had begun is taken over. "Fit"
  is worked out for the places the cards are going to (`toolgroups.wholeView()`), since React Flow answers only for where they are.
- **The card one pressed stays under the pointer**, glide or not, until what it was pressed for is there. For a change nobody pressed a card for (*Expand
  all*, *Collapse all*, a branch opened in the tree, a page read) the current one is held if it is in sight, else the card nearest to the middle; chosen once
  and kept until somebody moves the map. If it goes away its nearest ancestor takes its place.
- **What is moved in the tree is never what is held**, nor what is under it (`movedBetween()`), though it is the current one: held, it took the whole map along, and the
  next one to move was out of sight. The map stays, and goes by the least where the moved card would be out of sight.
- In Columns the view moves with a branch only when what opened would be out of sight: a second press at the same point can miss the card then.
- **A hand has the view at once, and never the cards**: a press holds the card it comes down on; a wheel, a drag or a press on the ground hold none. It is one on the map itself,
  or one that moves the overview map; the toolbar, the legend and the capsule are not the map.
- **A gesture is not lost to it**: a line, a rectangle or a press on a line has the cards at their places at once (`glide.land()`), its own under the pointer.
- **No change leaves the map without a card in sight**: where none is, as after a hand stopped the view over empty ground, the nearest comes in by the least, by the
  same clock; after a hand, once it is off the map. Not on a way, while a view is owed, or for a pan alone.
- None under reduced motion, on the first drawing, while a redrawn workspace is put back, or past `MANY`; a hidden page ends it at once.
  `track('glide')` has Behat wait.

**A low window** (up to 30rem high): the bar has one line, the map's tools and the current one's share another (`toolgroups.isTight()`, under 750 px of
map), the folded sheet stands beside them, and a press on *Map* or on an arrangement brings the page to the map (`useshownmap.ts`); by key it goes there with
the first key that goes to a card. Not as the page opens.

## 9. Words, and how it is proved

| Key | English | Portuguese |
|---|---|---|
| `hubv2_arrange`, `hubv2_arrange_now`, `hubv2_arrange_short` | Map arrangement; Map arrangement: {$a}; Arrangement | Arranjo do mapa; Arranjo do mapa: {$a}; Arranjo |
| `hubv2_arrange_columns`, `hubv2_arrange_board` | Columns; Board by domain | Colunas; Quadro por domínio |
| `hubv2_cmd_arrangecolumns`, `hubv2_cmd_arrangeboard` | Arrangement: columns; Arrangement: board by domain | Arranjo: colunas; Arranjo: quadro por domínio |
| `hubv2_board_reading`, `hubv2_board_held` | Reading the board…; Open the others one at a time. | Lendo o quadro…; Abra as demais uma de cada vez. |
| `hubv2_board_held_small`, `hubv2_board_cut` | Press another, and the button that opens it comes here.; The board does not fit the map whole. | Pressione outra, e o botão que a abre aparece aqui.; O quadro não cabe inteiro no mapa. |
| `hubv2_board_onedomain` | This structure has one domain, so the columns are its competencies. | Esta estrutura tem um domínio só, então as colunas são as competências dele. |
| `hubv2_board_lines` | On the board only the lines of the current one are drawn. | No quadro, só as linhas da atual são desenhadas. |
| `hubv2_board_some` | {$a->shown} of {$a->total} competencies here. | {$a->shown} de {$a->total} competências aqui. |
| `hubv2_board_some_short`, `hubv2_board_onedomain_short` | {$a->shown} of {$a->total}; One domain | {$a->shown} de {$a->total}; Um domínio só |
| `hubv2_a11y_board` | the board's own keys, for a screen reader, in place of the tree's | the same |
| `hubv2_a11y_blocks` | Page Down and Page Up go to the next and the previous first-level competency. | Page Down e Page Up vão para a competência seguinte e a anterior do primeiro nível. |
| `hubv2_keys_blocks` | Next or previous first-level competency, on the map | Competência seguinte ou anterior do primeiro nível, no mapa |

**Security**: a person changes how their own hub looks, through core's preference service; both doors clean by `ARRANGEMENTS`, an unknown word keeps what is
stored, and a page left open writes none. Tests first: `hub_map_test`, a known arrangement kept beside an unknown one, a write that names none beside one
that does.

**Jest**: `mapview`, `boardlayout` (no two boxes overlap, 0 to 20 domains; 200 flat and one long among eight), `boardreads`, `useboardreads` (a request whose
second call fails; a branch that never comes whole), `readledger`, `firstview`, `glide`, `useglide`, `usearrange`, `usearrangesaid`, `useshownmap`, `ArrangeButton`,
`BoardFrames`, `boardnote`; the keys' table in `keynav`; the sheet's measures in `stylesheet`. **Behat**, `hub_arrange.feature`: the board shows what the tree has
closed and leaves it so, until one is selected; it is kept for the next visit, and so is the way back; by keyboard alone; two are related on it; on a narrow
page. **Gates**: `mutations/hub_board.conf`.

---

# Part 3. One branch alone, and the network

## 10. One rule for what has no card (built)

`viewFor(view, target, {kept, shows})` (`mapview.ts`, pure): the first of a closed list of views in which the target has a card, the nearest to what is shown
first, and what gave way for it, in order. The list: what is shown; the network round another centre; the whole structure; the network's kept
arrangement with the branch still alone; both. `shows` is asked of each, so the rule knows nothing of how a view draws. Null where the target has a card in
none, and then nobody waits for one. It is tested over every arrangement, branch, centre and target, the structure among them.

It was to be a loop that drops the branch and then leaves the network. A competency with no relation that is inside the branch would have lost the branch for
nothing; the closed list ends by itself and keeps it.

`lead()` of `usemapview.ts` asks it, before the card is waited for: for the search, the check, a name, a line, an address, a move that landed, what is brought into
sight, and the structure itself. A press on a row of the tree beside is not being led: it selects, the panel describes it, and the map stays, with that said on it.

**What is told, with the way back**, stands over the map where the branch's capsule stood, and not in the message of the moves: that one has a single Undo, and
telling anything else there ends it, so a competency moved out of the branch would have lost it. It stays until another branch or arrangement is chosen or it
is closed; with no way back, as for a competency that is gone, it goes by itself after twenty seconds.

## 11. One branch alone (built)

**"Show only this branch"** (`onlybranch`), an action that looks: a reader has it in the commands. Its card stands in the structure's place, opened;
the headings keep the real levels; on the board its children are the columns, or the rows of one frame where none has any. The tree beside stays whole.

- **It holds its root open by itself** (`usebranchalone.ts`), whatever the tree has open, and reads it again when it was left unread. While the tree lacks the
  root, or what is under it, the map holds what it showed. Then the server is asked where the root is, and the branch ends only when it is not there.
- **The capsule** (`BranchCapsule.tsx`): "Only {name}" and a cross, over the map at its start, 12 px in and 40 down, 12 and 12 on the board; `brand-tint`,
  `radius-lg`, 40 px tall, 44 on a narrow page. Under the name one line says, where there is something to say, that the current competency is not in
  the branch, how many of the findings are, or that the branch could not be read.
- **Beside a mode's capsule** where the two are 8 px apart, else 8 under it. That is measured: the mode's is 780 px wide in Portuguese since it has the choice of what is
  linked, not the 540 of the picture, so they stand side by side from about 1,350 px of map and not from 1,100.
- **Left** by the cross, "Show the whole structure", Escape (`USES`, between the picks and the workspace over the page), being led out, its competency
  deleted, another structure. The focus goes to that branch's card, now in the whole, or to who was led to; an Escape leaves it where it is.
- **Whatever way the whole comes back, the current competency keeps a card there**: the way to it is opened in the tree as the branch ends, as it is as one is selected in
  it (V16). The same as the network is left for another arrangement.
- **What stands on the map has a line of its own** (`underLine()` in `keynav.ts`): a first view begins under the capsule, or under what is told after it, with the branch's card at its
  head, for as long as the least that has to be seen fits over the foot; on a lower map it goes round it. Where the whole was seen before, its view is exact, and what is told keeps off
  the current card and off the branch's, and may lie over others. Who is led to a view kept so comes down from under it where no side has room (`branchTarget()`). On a map too low for it under a mode's capsule it is its icon and its cross beside the tools.
- **On a phone** its words have their line, and what can be done is under them beside the cross: 99 px with the reason at 320, of a map of 355.
- **What is said of an arrangement counts the branch** once it is read. The legend and the lists of a lens count the structure, whatever the map shows of it.
- **Its view is its own** (`shapeOf()`), so that both ways go back to exactly where the map was. A redraw of the tab carries the branch with its path and its name.
- F8 walks the branch's own findings first and says how many of all they are as it comes into them; after the last of them in that direction it leads out. Where a finding
  is that the tree has not read is asked of the server, once, in one request.
- A relation that leads out has no line, and the card says how many are off the map; *Relations on the map* of one whose relations all lead out leads out first.
- *Expand all* opens the branch, its root in the tree too; the board reads the branch alone, by the same limit of 500.

## 12. The network (built)

What was built departs from what follows in these points, each the smallest that keeps its promise:

- **A long group is folded** (`foldedBy()`): with more than seven columns, and more of them than its tallest has cards, steps that follow one another share a column. A chain of forty
  was whole at 8 % and is at 48.
- **`viewFor()`** tries another centre of the network before anything gives way; what gave way is told over the map, with *Back to the network* (section 10). Where a branch stands alone and the network alone
  gave way, its capsule says so under the branch's name and has the way back.
- **A third line for a lens's words**: a card of 88 px has room for the name, the domain and the lens. Its strip takes the name's second line under 50 %.
- **A card outside the branch** has a dotted edge as well as `surface-alt`, which is the same colour as `surface` in the light of the family's theme, and says so by ear.
- **The cards are drawn together the first time**, and from then on each as it is known: a relation made brings its card a moment later, with no wait over the others.
- **The map is framed as a network once it has a card**: until then it stands where it was, so the cards appear and do not glide from Columns. Where it is dragged meanwhile is
  nobody's view.
- **It comes back exactly where it was left only as the same network**: round the same centre, with the same ones on it and the current one in its place. Else it moves by the least
  that shows the current one.
- **Who is deleted leaves it at once**, with what was under them, before the relations are read again. Whoever is led while the relations could not be read stays, and is told.
- **Entering the network ends *Change parent***, and beginning that leaves it: whichever came last is what the person wants.
- **Who selects a competency with *Relations on the map* that is not among the nearest** has the network drawn round it: that is how one asks for another centre.


**Who, and where** (`network.ts`, pure): every competency that has a relation, 120 at the most. Past that, those nearest by steps to a centre that is
fixed as one enters, and changes only when somebody is led to a card that is not there or asks for it. Each group from its most related one outwards, in
columns; in a column by eight passes to the mean height of the related; groups in lines about 1.6 times as wide as they are tall together. Only `+ - * /`,
`Math.sqrt` and comparisons. Not mirrored, but its sides are the page's.

**A card**: 232 by **88**, 8 more up and down in the same grid. Its second line is "HUBUX-4.2 · Assessment", ID number and domain in words; at `names` the
name in two lines and the domain in one; at `blocks` the current one and those related to it keep both. By ear a card says its relations, three names and
then a number, and its group, in place of a level that is not drawn. *Relations on the map* is named as the way through all of one card's lines. The lines
that are not the current one's at 0.35.

**First view**: the whole from 50 %, else 75 % over the current one; with none, over the centre, or over who is related to most. A relation made there has its new card in sight, or the
current one where it made one group of two, and so has its undoing: the whole is framed again where all of it was seen. Where less than 22 rem of the map is in sight the note is an icon that unfolds, so that two cards are not under it. Nobody related: words and, for who manages, *Relate competencies*. While the relations are read or lost it
says that, and never "none".

**Reading it**: `local_dimensions_get_structure_nodes(frameworkid, competencyids[])`, at most 120, one row for each id asked, in the order asked, each what
`get_structure_node` answers for one, from one function both call. `getNodes()` goes over it. `usenetwork.ts` keeps what it read beside the tree.

**There**: a press reads the way, selects and opens it in the tree. Relating brings a card and undoing the last takes it away. *Change parent* goes to the kept
arrangement and says so. No picking. "See as a network" stands in the Relations lens's legend and in the notices that say that not every line is drawn.

**Security**: whoever may see the structure, by its own row's context; an id of another structure is not found and never looked up there; 121 ids are refused,
not cut; one answer for a structure that is gone and for one that may not be read. Tests first: a reader without the right beside a holder; an id of another
structure beside one of this; 121 beside 120; the same reads for 5 and for 50; each row what `get_structure_node` answers. `every_door_test` has it.

| Key | English | Portuguese |
|---|---|---|
| `hubv2_cmd_onlybranch`, `hubv2_cmd_wholetree` | Show only this branch; Show the whole structure | Ver só este ramo; Ver a estrutura inteira |
| `hubv2_branch_only`, `hubv2_branch_left` | Only {$a}; Showing the whole structure. | Só {$a}; Mostrando a estrutura inteira. |
| `hubv2_branch_led` | Showing the whole structure: "{$a}" is not in that branch. | Mostrando a estrutura inteira: "{$a}" não está naquele ramo. |
| `hubv2_arrange_network`, `hubv2_cmd_arrangenetwork` | Network of relations; Arrangement: network of relations | Rede de relações; Arranjo: rede de relações |
| `hubv2_network_see` | See as a network | Ver como rede |
| `hubv2_network_led` | Showing "{$a->arrangement}": "{$a->name}" has no relation. | Mostrando "{$a->arrangement}": "{$a->name}" não tem relação. |
| `hubv2_network_nothere` | "{$a}" has no relation, so it is not on the map. | "{$a}" não tem relação, por isso não está no mapa. |
| `hubv2_network_some` | {$a->shown} of {$a->total} related competencies, those nearest to "{$a->name}" | {$a->shown} de {$a->total} competências relacionadas, as mais próximas de "{$a->name}" |
| `hubv2_network_none` | No competency is related to another yet. | Nenhuma competência está relacionada a outra ainda. |
| `hubv2_network_noparent` | The network draws no parents: showing "{$a}". | A rede não desenha quem é pai: mostrando "{$a}". |
| `hubv2_network_reading` | Reading the relations… | Lendo as relações… |
| `hubv2_a11y_network` | Up and Down go through the related competencies, group by group. Right and Left follow a relation to that side. Page Down and Page Up go to the next and the previous group. Press Enter or Space to select. | As setas para cima e para baixo percorrem as competências relacionadas, grupo a grupo. As setas para os lados seguem uma relação para aquele lado. Page Down e Page Up vão para o grupo seguinte e o anterior. Pressione Enter ou Espaço para selecionar. |

The words of the ways back, and of the notes that are written on the map, are given with the code. *(Built: two sentences say "group 1 of 3" and "related to A, B, C and 4 more" by ear; "is not among them" is for who is related and too far; one sentence says both reasons where both gave way.)* **Gates**: `s9_led_out_in_silence`, `s9_request_left_behind`,
`s9_row_pressed_leads_out`, `s9_branch_after_the_page`, `s9_branch_root_closes`, `s9_branch_lost_in_a_redraw`, `s9_level_from_one`, `s9_network_by_arrival`,
`s9_network_line_over_two`, `s9_network_cut_follows_the_press`, `s9_network_unread_is_none`, `s9_network_more_than_120`, `s9_nodes_of_another_structure`,
`s9_nodes_without_the_right`, `s9_nodes_one_by_one`, `s9_nodes_unbounded`, `s9_parent_picked_in_the_network`.

---

## 13. The focus, after

| After | it goes to |
|---|---|
| an arrangement by its menu, a command, View options | the button; where the commands were opened from; "View options" |
| *See as a network*; *Show only this branch* | the network's Tab stop; that branch's card |
| the capsule's cross, Escape in it | the same card, in the whole |
| being led out | who was led to, by `mayLand()` |
| the card that had it leaves the network | the nearest related one that stays, else the first; with none, *Relate competencies* |
| the same while somebody is being led out, as by F8 | who was led to: the map gave it on, and not the person (`Handed`) |
| a card that is waited for | that card, unless the person has gone elsewhere; where its parent is closed, the nearest above it |
| a menu whose card the map has no more | the nearest above it that is drawn, else the first |

## 14. What S10 finds ready

Marks go by id, so they survive an arrangement and one branch alone. On the board and the network no line of the hierarchy is there to paint. At `names` and
`blocks` a sign takes the strip's place, whole for done, and an icon at 12px / zoom where the triangle of the findings stands. The capsule of a mode keeps
the middle, and the branch's gives way under it.

## 15. For the owner to know

No top down; a reading service in part 3; the network is not remembered; nothing closes on the board, and an arrangement opens nothing where a selection
does; no toolbar on the board's cards; 120 cards at most on the network; and, in part 1, the ID number that a card loses at the zoom a common laptop
opens at, for a name of 10.7 px in place of 7.5.
