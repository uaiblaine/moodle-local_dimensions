# Plan: stages, gates and the owner's decisions

**State on 2026-12-24:** the owner accepted the recommendations of all twenty-five decisions, O1 to O25, and asked to
start. O24 replaces O16: the classic view goes at the end of S6, as its part B, a pull request of its own. The stages run in the order of the table, R1 right after
S1 and R2 after S6; a stage that is done says so beside its name.

Nothing here started before the owner's yes, given on 2026-12-24. Each stage is one pull request that can merge alone and leaves the
hub whole. They run in order, because S1, S2 and S6 share `Panel.tsx`, and S3 to S10 share `Hub.tsx`.

## 1. Stages

| Stage | What goes in | What stays out | Gate |
|---|---|---|---|
| **S0** Repairs, done in `2026100563` | U1's cut names (one CSS rule); U15, the count over "Check"; U19 and U25, one term each | any change of layout | Tier 1: phpcs, phpdoc, grunt, the touched tests, a look in the browser |
| **S1** The node acts, done in `2026100564` | Toolbar on hover, pinned on click; double click and Alt+Enter edit; right click opens the menu; the menu's 11 items; "+" on the framework's row; the panel loses its "Actions" (points 2, 6, 7; U3, U8, U9, U11) | the panel's new order; drag | Tier 2 with Behat |
| **S2** The panel reads, done in `2026100567` | New order; the numbers open their lists, below for up to five and in a window for more, with the classic columns and a search; folded sections; no empty rows; width by drag and keys; hide and show; the framework's description; the honest answer for a reader (points 1, 3, 4; U12, U13, U16) | adding or removing links from the lists: that stays in its dialogue | Tier 3 with Behat: the usage service returns more, by capability |
| **S3** The tree moves, done in `2026100568` | Row order and width; a row's count drawn whole or not at all (a narrow row can still cut "24" to "2"); what a row of a 200 px tree shows, where S1 left it "More" alone; "Rule" back in the display options; drag and drop; "Position" in "Move to…"; undo (point 8; U1, U10) | drag on the map; dragging several at once | Tier 2 with Behat. Core's move services only, none of the plugin's |
| **S4** The map, done in `2026100569` | The card; the canvas toolbar; the lens as a menu, its legend on the map; rule labels in their lens only; elevation and spacing tokens (U5, U6, U17, U18) | contextual zoom, focus on one branch: S9 | Tier 2 with Behat |
| **S5** One bar, done in `2026100570` | Context, framework, search, views and tools on one line; the framework's actions in a menu always in sight beside its name; the picker with each framework's size, hidden mark, and edit and hide on its row; "Show hidden frameworks" (board 20); ID numbers in the search; "Expand" (point 5; U2, U7, U14) | the administration's own rows above it, which are the theme's | Tier 3 with Behat: a count per framework is new SQL |
| **S6** Several, and the checker, done in `2026100571`; its part B, the classic view's end (O24), done in `2026100572` | Current against picked; the panel lists the picked; room for the dock; picking by area on the map; "Set appearance" with its five fields and the contrast panel, for several and for one (board 18); the checker as a list that leads to the node (U4, U21, U22); a position for several moved together, which S3 left at the end | new bulk actions, new checks | Tier 3 with Behat: the check's service returns two more fields |
| **S7** Other widths and states, done: its part 1, keys, colours and low windows, in `2026100577`; its part 2, the narrow workspace, in `2026100578`; its part 3, waiting, empty and failed, in `2026100580`; what a phone's Safari showed, in `2026100581` | One view at a time and a bottom sheet on a phone; the shortcuts behind "?"; skeleton, empty, no result and failed states; a pass by keyboard, dark mode and right to left (U20) | drag by touch: "Move to…" does it | Tier 2 with Behat |
| **S8** Relate, done: its part 1, the lines, in `2026100579`; its part 2, the mode *Relate*, in `2026100582`; its part 3, *Change parent*, in `2026100583` | Relating by connector, by two clicks and by keyboard; the search where a connector is dropped on nothing; relation lines with their own toolbar, drawn to closed branches too; "Change parent" (board 15) | kinds or directions of relation, which core does not have | Tier 2 with Behat, and tier 3 for part 1, whose lines to closed branches need one more field of the insights. Core's relation services, and its move service for "Change parent", behind the same question as in S3. Needs S4, whose canvas toolbar holds "Relate" |
| **S9** Arrange (`s9-arrangements.md`): its part 1, large and far, done in `2026100584`, its part 2, the board by domain and the glide, in `2026100585`, and its part 3, one branch alone and the network, in `2026100586` | Part 1: only visible cards for large frameworks, contextual zoom. Part 2: board by domain, the glide. Part 3: one branch alone, network of relations (board 16) | places chosen by hand; a layout library; top down (O18) | Tier 2 with Behat, and tier 3 for part 3, whose network reads by a service |
| **S10** Simulate a rule (`s10-simulation.md`), done in `2026100587` | In the Rules lens, children marked as proficient and what follows from it, by the rule's outcome: only "Complete" counts one level up (board 17) | saving a simulation; real learners' ratings | Tier 2 with Behat. The client's rule is checked against core's `competency_rule_all`, `competency_rule_points` and the four outcomes by a shared table of cases |
| **R1** Windows, done in `2026100565` | A React window around core's forms, the competency's and the framework's; the contrast panel in React (board 19, `react-migration.md`) | rewriting a form's fields | Tier 3 with Behat. Right after S1 |
| **R2** The rest, its part A, the confirmations, done in `2026100573`; its part B, the rule, done in `2026100574`; its part C, the links, done in `2026100575`; its part D, a structure's scale and the import, done in `2026100576` | Rule, courses and activities, a framework's scale, confirmations and the import's window in React | the Learning plans tab | Tier 3 with Behat, a pull request for each. After S6 and O24 |

Every stage carries its strings in `en` and `pt_br`, a version bump, the changelog, the rebuilt `js/esm/build`, Jest
tests for its rules and at least one Behat scenario by keyboard. S2 and S5 answer the `secure-by-design` questions
in the pull request. No table, no tag, no release and no MDL Shield command.

**What each stage must prove about the keyboard**, since the tree's model may not change:

| Stage | Proof |
|---|---|
| S1 | the tree and the map stay one Tab stop each; the toolbar's buttons are out of the Tab order, and each of them is in the menu that Shift+F10 opens |
| S2 | the divider is a `separator` with a value; arrows move it, Home and End go to its ends, Enter hides and shows; hiding the panel never drops the focus |
| S3 | "Move to…" reaches every place a drag reaches; the result is announced; the focus stays on the moved row |
| S5 | the picker: arrows walk the frameworks and, sideways, a row's buttons; Alt+Enter edits, Shift+F10 opens the menu; closing a window opened from it gives the focus to the framework's button |
| R1 | Escape asks before losing what was typed; the editor's and the file picker's windows give the focus back |
| S8 | two competencies can be related, and a relation undone, from the map with the arrows, Enter and Escape; the mode says it is on |
| S6 | picking never moves the panel's competency; clearing gives the focus back to the tree |

**What R1 left.** The *Structures* menu (new structure, import) keeps Moodle's dialogue until S5 and R2; the classic list
and the Learning plans tab until O24 and a project of their own. The panel takes several pairs and suggests what serves
them all, but the list of names, "The lowest of 3" and what it says when no colour serves are S6's. A form opens at a
section or at a field (`section` of `FormWindow`): S6 names the first field of the appearance, since a custom
field category has no name to go by. The window's test page is not in the repository.

**What S2 left.** The window's columns are the classic ones: "Enrolled" and "Competencies" of the boards need a right and a
count for each row. Template names lead nowhere, as in classic. The panel does not name the first field of the appearance:
that would be an action in it, which O1 refuses, so it is S6's alone. The lens's section, the checker and the move's
controls were still in the panel, and a lens showed a hidden panel for the visit: S4 ended that for the lens. Under
816 px the panes stand one under the other; the bottom sheet is S7's, on the same class. The usage lens keeps its
own three levels, so a framework manager can read "used" there and "no access" in the panel. The classic list's number of
activities is read from the usage service, and goes with it.

**What S3 left.** Several competencies moved together still go to the end of the parent chosen: whether they get a position,
and what becomes of those already there, is a question for S6. So is the pick box at rest, which stays in sight. Only a mouse
drags, only in the tree and one competency at a time: a finger or a pen has "Move to…" until S7, and the map has no drag. A
row with others picked does not drag and says so. Only the last move is undone, and not one that erased a rule (O6), though core
could put the rule back.

**What S4 left.**

- For S5: the number of children of a branch nobody has read. The server says only that there are some, so a card and a row have a
  chevron without a number until then, where the boards draw one. The bar around the lens's button is still the old one.
- For S6: the checker, whole, which fills the panel with F8 as before; picking an area, whose tool joins the toolbar's second group;
  the room under the panes for the dock, of which only the map's foot was moved out of the way. The pick box covers the top of a
  card's band.
- For S6, S8 and S9, which add tools: the toolbar's buttons are already 30 px wide on a phone's map of 292 px, and 28 is their
  least, so another group needs another way there.
- For S8: "Relate", the toolbar's last group; what a target of a move looks like; and the move's own controls ("Make it a
  top-level competency", "Cancel move"), which are still in the panel and had no stage: S8 needs a capsule on the map for its own
  mode, and decides there whether these join it.
- For S9: from far away a lens is told by its ground alone, since the words cannot be read at 20 %. The far view has to carry it by
  shape as well. The arrangement's menu takes the toolbar's third group, with "Expand all" and "Collapse all" in it.
- For whoever takes it: a selected card's toolbar keeps its size as the map shrinks, and at 50 % and under it can cover a
  neighbour that has the focus. The list of what stands on the map (`OVERLAYS`) cannot settle it: the toolbar hangs from its card,
  so moving the map moves both; it has to give way to the neighbour. A line between two related cards of one column passes behind
  both, so only its middle and its two ends are seen: S8 draws the arc of `canvas-links.md`. The move's message can cover a card
  with the map alone.
- Told to the owner with the pull request: no band without a chosen colour, in the tree too; a leaf's number of courses gone from
  its card; the lists behind "List", without "Set the rule…"; the legend over the toolbar in the usual view at 1440 px, where the two
  do not fit side by side; one Tab stop for the toolbar, where the Design System's file gives each button its own.
- The fleet's Design System (`moodle-dev`) has to follow in `node-card.md` and `canvas-toolbar.md`.

**What S5 left.**

- The title and the tabs keep their lines, since the title is in the theme's own header. So the workspace starts at about 265 px, where
  it did at 436 to 468, and not at the 170 of the boards.
- For S6, with the classic view: the server's framework line and its select, the page's context line in the Competencies tab, the mode
  link and "Classic view" at the foot of the list, the fourth cell of the views, and the classic list's own filter
  (`filter_by_context()`, gate `huc11_structure_tab_children`). The classic list still names hidden structures to a reader; the
  workspace no longer does.
- For S6, too: while a move is being written only the last action asked for is carried out after it, so two structures hidden in that
  moment would be one. Mended in its part A: all are, in their order.
- For S7: "?" and its button; the bar on a phone, which wraps to two lines, or three in classic mode, where the board has another one;
  the skeleton, in place of the frame that waits. A long structure's name is whole in the list, on up to four lines, and cut on the
  bar's own button, where a finger has no tooltip to read the rest: the panel has it.
- For R2: the import, still in Moodle's dialogue, from the bar's list and from an empty context.
- For S7, S8 and S9, which add tools: the bar's words give way by its own width (`barfit.ts`), so another tool costs every step 34 px;
  at 816 px the bar still held one line with "Expand", in both modes. In a workspace about 1000 px wide the search's own hint is cut.
- "Expand" is for the visit and has no key of its own. It was read against Boost, Boost Union and theme_dimensions, and driven in a
  page without a site; `docs/CLAUDE-long-form.md` says what would trap it.
- Told to the owner with the pull request: hidden structures are listed only to whoever manages them (C8 of the design), and "Refresh"
  is in the commands, since F5 now shows what the bar shows (C12).
- Seen and left: a template's form opens blank when somebody else deleted it, though core refuses its save; the search stops at 25
  results without saying so; outside the bar a tooltip still stays after a press of the mouse, until the focus goes elsewhere.
- The fleet's Design System (`moodle-dev`) has to follow in `container-picker.md` and `segmented-control.md`.

**What S6's part A left.** Its design and the decisions on the objections to it are told in the pull request; what they settled that the
boards do not show, and what is still open:

- Decided against a board: a picked row or card has no ground (U4 asked for a paler one), since a ground is the current one's and, on a card,
  a lens's. The checker's "Link" of board 7 is no solid button: the toolbar's first action is always the solid one, and the list names the
  action in words. The title of the check counts every kind, where the board drew one.
- For part B: the classic view, with the rows that hold its mode; the way out when the workspace does not start; a template's form that opens
  blank when somebody else deleted it.
- For S7: the bottom sheet, and "Pick several" in a phone's menu. No tool to pick by area is offered where only a finger points, since the
  toolbar has no room for it there and one finger pans.
- For S8: a toolbar group more: "Pick by area" took the second group's last place.
- For S9: the rectangle catches only the cards that are drawn, and does not scroll the map at its edge. Rectangles add up.
- A place for several stops at 500 of core's calls (`CALLS_MAX`): 505 took 1.0 s on PostgreSQL and 0.6 s on MariaDB, on this machine and with
  16 queries a call, so about 8 s where a query takes 1 ms. A position is a number over 100 siblings, as for one.
- An appearance and a move of several have no Undo: the service writes one value to all, and the offer holds one move.
- Seen and left: moving one competency by its own menu lets go, without a word, of what was picked inside it; clearing the picks ends the
  offer to undo the last move, since there is one message; "Check again" that finds the same number says nothing. The next move of a
  competency takes away what went wrong before it, "Read again" included, as it did before this stage. The five names over the "Move"
  window's list (V12) are scrolled away on a low window as it opens.
- Not looked at on a site: a screen reader, a finger, a pen, Safari, forced colours by the system. `hub-several` and `hub-check` are in
  `shots.json` and not taken yet.
- The fleet's Design System (`moodle-dev`) has to follow in `tree-row.md`, `node-card.md`, `canvas-toolbar.md`, `contrast-panel.md`,
  `docked-panel.md` and in the dock's own file, whose narrow step has one row.
- For S7, seen on a site at 1366 by 768: when the check, or a press on the panel's button, opens the panel, the map gets narrower and
  the chosen card can end under the legend or past the map's edge. It is brought into sight when it is chosen, not when the map changes.

**What S6's part B left.** The classic view is gone: the Structures tab, the classic list, the mode and its preference. Where each of its
things is now is in the changelog.

- Let go, and told to the owner with the pull request: exporting a structure that is not the one shown (F9 of `parity.md`, two presses
  away, and one condition of `commands.ts` if it is wanted), each structure's description in the list (F1), and the display options
  on the map (S17).
- The way out of a workspace that does not start, or of a page without JavaScript, is core's own page of the context's frameworks. Its
  list is core's: it does not know `local_unlistedcourses`, and is already in the category's More menu for the same people.
- `structure.showhidden` stays among the stored choices: the workspace's own list of structures keeps "Show hidden structures" there.
- "The classic view is gone", and the mark `classicgone` that asks for it, can go once every site has passed this version: with them the
  line (`ClassicGone.tsx`), its string, and the repair `classichub`.
- An old bookmark that ends in `#frameworks`, with no `tab=`, opens the tab last used, Competencies with the list closed or Learning plans:
  the server never sees that part, and the page takes it for no tab (`tab_hash.mustache`).
- For R2: a competency's card in the Learning plans tab is the last thing drawn by `competency_detail.js`; it could be the panel's.
- The README's pictures of the Competencies tab, and `hub-plans`, still show the classic hub: `shots.json` has the six, to be taken on the demo
  site. The three of "Manage participants" and `hub-template-fields` are of dialogues that did not change.
- The fleet's Design System (`moodle-dev`) has to follow in `tree-row.md`, whose table has a row about the classic tree.

**What R2's part A left.** The questions of the workspace are its own, and one window can stand over another. The rule, the links, a
structure's scale and the import follow, each a pull request, with `useQuestion()` for what they ask.

- Decided against the plan, which names "Hide it instead" alone: *See where it is used* stands beside it (W15). For a competency with none
  below it opens the list, for a branch or a structure it turns the usage lens on and opens what holds the uses. It is offered where one of
  the two has something to show: not for people's records or badges alone, nor for a structure that is not the one shown.
- "Hide structure" is offered for a competency only when people have records of it, since a link can be removed and hiding takes every other
  competency out of linking.
- For S8: the related competencies' dialogue, its question, and the `modal:hidden` listener of `Hub.tsx` that waits for it.
- Mended after the reviews, older than this stage: the bulk dock's deletion is checked again on the press too, and gives the focus to the
  neighbour. What a colleague adds while the run is out, after that check, still goes: each is a call of its own, and none is checked alone.
- For a branch or a structure the lens opens the way to the first 20 in use, looking for the place of 500 at most. The rest is marked as
  its branches are opened, and nothing says how many those are.
- Seen and left, older than this stage: with the tree alone at 390 px and a lens on, the legend at the page's foot covers the row the
  keyboard walks to, and would cover the first competency in use in a long branch. `pageSight()` and the rows' scroll margin leave it out.
- Seen and left: on a page 320 px wide in Portuguese, the button that deletes comes over an eighth of where "Try again" stood.
- Not looked at on a site: a screen reader over an inert window, a finger, Safari, forced colours by the system, 200 % zoom.
- The fleet's Design System (`moodle-dev`) has no file for a question (480 px, the focus on its title, the bin and the number in the button)
  nor for a window over a window.

**What R2's part B left.** "Set the rule" is a window of the workspace. Its design and the decisions on the objections to it are told in
the pull request.

- The number the children give stands in the window's foot alone (W12), and not a second time beside "Points needed" as the design drew it:
  with both, a sum that is short said the same numbers three times.
- When a colleague changed the rule meanwhile the window keeps what the person changed and takes the rest from what is saved now. It names
  what its fields took and what the next press would replace, five of each at most, and *Undo* goes back to it.
- The two choices stand side by side from 768 px, and not from 576 px as the design has it: core's names were cut in half the width.
- *Undo* compares the children as well as the rule, where the design named the rule alone: a rule taken away stays none when a child comes.
- Between the last reading and the write a moment is left. Core has no lock and no revision for a competency.
- Another plugin's rule keeps its name and its configuration, and only what it does when it is met can be changed.
- A child a colleague added is in the window as *New*, and not yet in the opened branch of the tree, which shows it once it is read again.
- For S10: `rulefacts.ts` reads a rule and `tests/fixtures/core_rule_cases.json` holds what core takes of its points; what a set of
  completed children does under each outcome joins them there. Section 5 of `react-flow.md` said that "Complete" always completes: corrected.
- For part D: `scalefacts.ts`, which tells a default value that is not proficient.
- `hub-rule-editor` in `docs/screenshots` still shows Moodle's dialogue. `shots.json` has the window, to be taken on the demo site.
- Seen and left, older than this stage: on a page written right to left no window has its veil. Core's CSS parser, which turns the sheet
  round, drops every declaration that holds `rgb(255 255 255 / 72%)`: `scrim` and `shadow` are lost with it, and some twenty more in the sheet.
  The two values are `block_dimensions`' too (`colour_tokens_test`), so it is one change to both.
- Not looked at on a site: a screen reader over the table and its *New* labels, a finger, Safari, the selects' own arrow keys, forced
  colours by the system.
- The fleet's Design System (`moodle-dev`) has no file for a field with its mistake nor for a table of fields in a window.

**What R2's part C left.** "Link courses and activities" is a window of the workspace, with a tab for what is linked and one for what can
be. Its design and the decisions on the objections to it are told in the pull request.

- A course that was linked shows its outcome in the row it was found in (W7), where the design drew only the way to the other tab.
- `local_dimensions_get_competency_links` takes one course alone (`onlycourseid`), which the design does not have: what is stored after a
  write nobody answered could not be read otherwise.
- The outcome is 224 px wide and not 208: core's "Complete the competency" was cut.
- Closing over a single save on its way asks nothing: it goes on, and only what goes wrong is told. It asks over what waits behind another
  and over what nobody knows the end of, and stops asking once that is known.
- *Refresh* reads the list in sight, and the linked courses with it, since the rows of the other tab say whether they are linked. The
  courses linked a moment ago leave the tab *Link courses* then.
- After a removal the tab *Link courses* asks how many there are as it comes into sight, and keeps its rows and its place (W7): reading it
  from the beginning would lose both. The course that was removed comes last in it when all of the list was read.
- An activity that is linked goes up into the list, as the design has it, and is not kept among those that can be: a line over them names
  the last one, and a second press within a double click links nothing.
- A course unlinked, or a structure hidden, by somebody else is told from `codingerror`, which core answers a new link with; the services
  were left as they are.
- For the owner, as today: core's "Override existing competency grade" of an activity is kept and not shown; hidden courses are not offered,
  though core lets who sees them link them; somebody who may link and does not manage the structure is not offered the window; the tab and
  the text are not remembered from one competency to another; and linking several picked competencies to a course is a new action.
- `local_dimensions_link_competency_course` answers 0 activities for a course that was linked already. The window does not use that number,
  and shows none until the course is read.
- Seen and left, older than this stage: the five services that write links ask for core's capability alone, which somebody whose enrolment
  was suspended keeps in a course that lets guests in. Core's own services do the same, so closing ours closes nothing. For the next
  security round.
- Seen and left: at 390 px in Portuguese the prompts of two searches are cut at the field's end; a screen reader has them whole.
- `hub-links` in `docs/screenshots` still shows Moodle's dialogue. `shots.json` has the window, to be taken on the demo site.
- Not looked at on a site: a screen reader over the window, a finger, Safari, the selects' own arrow keys, forced colours by the system.

**What R2's part D left.** "Configure scale" and "Import from CSV" are windows of the workspace, and R2 is done: what is left of the old
dialogues in the Competencies tab is the relations', for S8; core's own over a competency's scale stays. Its design and the decisions on the objections to it are told in the pull request.

- **3,000 rows were timed**, three levels and a fifth of them with rules, before anything was built: 24 s on either database on a developer's
  machine, 43 to 51 s with the machine loaded. It is under the minute that was the limit, by little, and a load balancer that gives a request
  less leaves the person with "The connection was lost". For the owner: an import as a background task with its progress.
- The structure's form refuses the marks of another scale too, where the design named the competency's form alone: a rating given while the
  form is open pins the scale, and core threw.
- The scale's two warnings stand over the buttons, as every window's do, and not in the part that scrolls, where thirty values hide them.
- The note under the import's box says that *competencies* keep the scale they have, where the design said that scales stay: the structure
  takes the file's, as long as nobody was rated.
- An import that no answer ever comes for is given up, and told, after ten minutes.
- Where there is no structure yet, an import that ends after its window says so in place of "No competency structures found", with *Show it*:
  there is no list there, and nobody is taken to it until they press it.
- **An import that updates a structure keeps the person's session**, where the design let it go for every import. Core writes a competency
  back whole, so one moved during the update got its old name, description and rule again, and so did the one it changed places with. The
  price: until it ends, up to a minute for 3,000 rows, every page the person opens waits, which the window says. Another person's change is
  not held: core has no revision to compare.
- **A category deleted while a structure is imported into it** refuses the import, asked under the lock and before the commit. Left: a
  deletion that has begun, and is still deleting the category's courses as the import commits, takes the category from under the structure
  after all; its ID number is said to be in use then, and nothing in the hub frees it.
- What the structure's insights say is not marked as old when an import updates the structure on screen; *Show it* reads everything again.
- An update writes the scale of a structure nobody was rated in, and the window says nothing of it before.
- Seen and left, older than this stage: `set_rules()` of the importer saves records it read earlier in the same import, so a sibling moved in
  between may get its old order back. It needs a test of its own.
- For the owner: the lost marks of a scale that came from a file are in the 5.2, 5.1 and 4.5 branches as well.
- Not looked at on a site: core's file picker over the window and the note that comes with the tick, a second page while a large file is
  imported (the session is let go for a new structure and kept for an update, which only two requests show), a screen reader, a finger,
  Safari.
- The fleet's Design System (`moodle-dev`) has no file for a table of marks in a window.

**What S7's part 1 left.** The keys, the colours and the low windows are done; part 2 is below, waiting, empty and failed are part 3.
The design of the three and the decisions on the objections to it are told in the pull request.

- "?" is heard on the items of the panes and on the bar's buttons, and not on the whole page: a shortcut of one character would need a
  preference to turn it off. The strip of keys at the tree's foot is gone, and with it the only words that told of the drag: the list has them.
- The button is left out of the bar where the panes are stacked and only a finger points: it took a third line at 412 and 430 px. With
  a mouse it stayed. Mended in part 2: it is an item of "View options" at both.
- A row of the list is a table's to a screen reader and a line of its own to the eye, since one long shortcut narrowed the words of all.
- A menu lower than what it holds has its foot shaded, which the design did not have: at 844 by 390 it ended right after an item, and nothing
  showed that "Delete" was below. The review found the same in the list of the keys and in every list of a layer, which have the shade too.
  Forced colours have none. What scrolls in a form's window has a foot of buttons under it and no shade.
- The review found that a phone lying down with its keyboard left a form a strip of 32 px: how low the window is for a dialogue is now what
  is in sight of it, and no media query. In the plans' tab the dialogues are core's and were not looked at.
- The list does not tell that the map's empty ground is dragged to move it: X3 did not name it, and the owner may want it.
- Under forced colours the row that would receive the one dragged and the current row have the same edge; the words beside the pointer name
  the place.
- "?" is not heard with Alt or Ctrl held, and a keyboard that types it with AltGr or Option was not tried. The button and the commands do
  the same.
- `block_dimensions` had the same six colours: its pull request goes with this one, and either can be merged first, since the test that
  compares the two blocks of tokens reads both notations.
- Seen and left, older than this stage, on the learner's pages written right to left: `.local-dimensions-hero-collapse`,
  `.local-dimensions-progress-text` and the grip of `.local-dimensions-central-plans-resizer` are centred by a move core does not turn.
- `hub-competencies`, `hub-several`, `hub-check` and `hub-context-switch` in `docs/screenshots` are of before this stage:
  the bar has no button in them, and the first shows the strip of keys. `hub-keys` is in `shots.json`, to be taken on the demo site.
- Not looked at: a phone with its real keyboard and bars, VoiceOver, NVDA, forced colours by the system, Safari.
- The fleet's Design System (`moodle-dev`) has to follow in `menu.md` (it scrolls) and with a file for the list of the keys.

**What S7's part 2 left.** A workspace under 816 px shows one view, its bar in two lines, what is selected at the foot and the panel in a
sheet. What was settled that the board (Estreito) does not show, and what is still open:

- For the owner to confirm, each one line to change: a narrow page opens on the outline for a stored "Both" (D-1); the sheet lies over the
  hub's own pale veil and not the board's dark one (D-3); with a finger there are boxes only after "Pick several" (D-5); the map has zoom out
  and zoom in beside the board's one button (D-6), since a pinch alone shuts out who has one finger.
- Added to the board's menu: "Commands" and "Keyboard shortcuts", which the bar has no room for, and "Expand all" and "Collapse all", in "Display
  options", which is on the map too for that reason.
- The first column of the map begins 48 px lower than the design has it, so that the first press does not put the toolbar over the heading.
- For S8: "Relate" is the fourth button of the narrow toolbar, and what it asks takes the peek's form for a move. For S9: `toolsAway()` turned on
  for a wide page ends the toolbar that covers the card above there too; an arrangement brings its own first view, since this one is by column.
- For part 3: its skeleton takes this shape, and what fills the panel while it waits comes up in the sheet like the rest.
- Weak, seen in the page without a site: at 320 by 256 (400 %) the map's tools lie over the last 7 px of a card one is led to, and an open
  legend covers most of the map; on a tablet held upright the map opens on one column with room to spare beside it; in a low window the bar
  scrolls away, so after a phone is turned in the middle of a move "Cancel" can be under the window's end until the page is scrolled.
- Settled after the reviews: a map that is drawn again keeps the view it was left with (X6), so a page loaded wide with nothing selected and
  then made narrow shows the desk's whole tree at the first press on "Map", and not one column; "Fit everything", pressed twice, goes to it. The
  map brings back no more than the current card.
- Left alone: the rows of the list in "Move to…" are under 44 px for a finger; at 1366 by 768 the map opens at about 55 %, as before.
- Not looked at: a real phone with its bars and its keyboard, a finger's drag against the browser's own "pull to refresh", Safari, VoiceOver and
  TalkBack. `hub-narrow-tree` and `hub-narrow-sheet` are in `shots.json`, to be taken on the demo site.
- The fleet's Design System (`moodle-dev`) has to follow in `panel-popover-sheet.md` (the peek, the height, the drag), `docked-panel.md`, `menu.md`
  (pages, a hint at the line's end), `canvas-toolbar.md` and `node-toolbar.md` (the narrow forms), `tree-row.md` and the dock's file (one line).

**What S8's part 1 left.** The lines, their toolbar and undoing are done; the mode *Relate* is part 2, *Change parent* part 3. The design of the
three and the decisions on the objections to it are told in the pull request.

- Measured first, on 2,001 competencies with 5,000 relations: the service answers in 36 ms on PostgreSQL and 35 on MariaDB, 369 KB with the new
  field, in the same eight reads. The map pans at 17 ms a frame with "Expand all" (404 cards, 3,596 lines) and at 33 with everything open; with
  everything open, opening or closing a branch takes one frame of about 570 ms, 267 of them without a line. S9 draws the visible cards only.
- The keyboard's way in this part is an action of its own, *Relations on the map*, in the menu and the commands, which the design left to the
  dialogue. The owner has not seen its words or its icon. It opens the first line of the item, and "1 of 3" goes on to the others.
- From the tree it gives the focus back to the tree. On a narrow page the outline has it too, and the map takes the outline's place for it, only
  once there is a line to show; Escape or undoing gives the place back. The design does not say it, and the owner has not seen it.
- For part 2: `related_competencies.js`, its action and the listener of core's `modal:hidden` go; `test_a_relation_is_written_in_one_place` then
  has one file less. A second limit on what the mode draws (Y17) comes from the numbers above.
- Joined with S7's part 2: `toolsAway()` alone says when a toolbar leaves for the map's foot, where the line's has the place of the card's. A line
  closes as the sheet, a list of the bar or *Pick several* comes, and while a press picks no line is pressed: the mode alone changes what a
  press means (X14). The keyboard's way stays there. For part 2: *Relate* is one more of `others` and of `picking()`.
- In a map of 320 by 256 px (400 %) the toolbar lies over the map's tools, which are behind it until it closes.
- For part 2: the list of the keys does not tell that a line can be pressed, as it does not tell that the ground can be
  dragged. The keyboard's way is in the menu and has no key.
- *Fit everything* counts the arcs past the last column with the cards. With the lens at 1024 px beside the tree the map is at 43 % for it,
  where it was at 47.
- Going on to the next line with the pointer keeps the toolbar still, so it may cover a card of that line; by a key it never does where there
  is room.
- For who has the usage lens open what is used (`openUses()` in `whereused.ts`): a map that shows as many competencies as it can opens nothing
  and says nothing.
- In a message written in English on a page right to left the quotes and the full stop stand at the wrong end, as in the moves' messages.
- `hub-relations` is in `shots.json`, to be taken on the demo site once two competencies near the one it opens on are related; the shots with a
  map in `docs/screenshots` show the old dotted lines.
- Not looked at: a finger, a pen, Safari, a screen reader, forced colours by the system; two people who relate the same two at once.
- The fleet's Design System (`moodle-dev`) has to follow in `canvas-links.md` (dashes, dots, the arc's numbers, the toolbar and its list).

**What S7's part 3 left.** What waits, is empty or fails says so in its own place, and S7 is done. What the board (Estados) shows otherwise, and what is
still open:

- Decided against the board, each with its reason in the design: a branch that failed is a row and a card with "Try again" and not a panel of
  200 px, since a row is a stop for the keyboard (D-14); an empty structure keeps the tree, its root and the panel (D-15); "Import from CSV" keeps
  its own words, since an import makes a structure or updates the one with the file's ID number, and never fills "this one" (D-16).
- Of the empty structure on the map alone, the view opens on its card at the top start and not in the middle, or the words would end under the
  tools. On a narrow map and in a window under 768 px high the picture goes, and in one under 480 px the line that names the first level too:
  the title and both buttons end over the tools. At 844 by 390 they are still below the window until the page is scrolled: the card's own toolbar
  has the same button in sight.
- The cover of a tab that is read again lies at z 7 and not at 6, which is the narrow bar's since part 2.
- The words of the long wait are shown by the page's script and not by the frame, which a bundle that never comes does not draw.
- Mended on the way: "Load more" on the map had no pointer, since React Flow takes it from a card that can be neither selected nor dragged.
- Weak: in a tree of 360 px the words of a branch that failed are cut ("Não foi possível abrir Av…"), whole in the row's name and its tooltip, right under
  the branch they are about.
- The frame's width is the window's (D-18): with a drawer of the theme open it can have the other shape for a moment.
- Left alone, of before this stage: the searches of "Move to…" say nothing while they wait, and tell a loss in Moodle's own dialogue, as its "Load
  more" does; the same dialogue tells of a search's hit, a link or the picks of a branch that cannot be read.
- Settled after the reviews: a tab that is drawn again opens each branch by itself, and one that is lost has its row again; what was selected in it
  is not, since "Try again" brings the branch and not what was selected there. On a phone's map the card of a lost branch comes in whole and its
  parent gives way. The fall's "Refresh the tab" has the one ring, with no cover over the pane. A hub fixed to a category is sent nowhere else.
- Right to left with Latin words, the panel's own facts (the description, how it is completed) still have their full stop at the wrong end.
- For S8, S9 and S10: a new wait is told by `useSlowly()`, a new reading of a branch hands its loss to `miss()` with how many it had, and a search of
  its own is `useSearch()`.
- Not looked at: a phone, Safari, a screen reader over the frame that becomes the workspace,
  the Learning plans tab under the new cover. `hub-search-none` is in `shots.json`, to be taken on the demo site.
- The fleet's Design System (`moodle-dev`) has to follow in `skeleton.md` (the words beside the blocks) and `empty-state.md` (a branch that failed).

**What Safari on a phone showed.** The narrow workspace was used by touch in the iOS simulator (iPhone 17e, iOS 27.2) for the first time.

- Mended in `2026100581`: the page's floating buttons over the way to the details (measured, so X15 holds at every width and for any theme), the
  inline editor under the keyboard, the short message in two lines; and, as precautions, how a layer is placed and when a dialogue scrolls for the
  keyboard. The two faults behind these last were seen once each on a site and not again: about 70 openings of the menu and 20 fields pressed on
  the unmended code were right, with the shade that says more is below. The shade alone does not cause them.
- Safari at times says that 100 px more are in sight than its bar of buttons over the keyboard leaves (469 and not 369 px at 390 by 699), more often right
  after the keyboard's setting was changed: a form's buttons are then under that bar until its tick is pressed. The page cannot tell.
- Open, for a decision: "Move to…" gives its search the focus as it opens, so a phone's keyboard covers the tree it is for; the bar's lists do not, and
  give it to themselves on a touch screen.
- Open, small: a button under the finger that closed a layer looks hovered until the next touch; menus show a keyboard's shortcuts on a
  phone; the page's button for the blocks can lie over the end of the row whose name is typed.
- Not looked at: a real phone, VoiceOver, the site itself with this version, an iPad.

**What S8's part 2 left.** Two competencies are related from the map or the outline by a line, by two presses, by keyboard or by their names, in
one mode with one bar that says so. Core's dialogue for it is gone, and with it the last of the old dialogues of the Competencies tab but
core's own over a competency's scale. *Change parent* is part 3.

- For the owner to confirm, each one line to change: *Done* is "Concluir" and not the board's "Pronto" (E-1), as in *Pick several*; a parent and
  its own child may be related (E-4), since core takes it; a drag begins anywhere on a card (E-9); a line that rests on a closed branch
  does not open it (E-10), nor does a hit of the search open its own (E-11); and the menu's words, "Relate to another competency".
- Settled where neither the board nor the design says it: beside the outline the bar is a strip over both panes, which are as much lower for it;
  after a pair *Relate another to "…"* takes the sentence's place over the map, in that strip and on a narrow page, or the bar would grow by a
  line, or cut the sentence;
  a line begins once the pointer has left its card, and not at 5 px; the first is let go of as the pair is sent and not as it is
  answered.
- Settled as S7's part 3 joined it: a lost branch is pressed to try again in the mode as out of it, and is no end of a link; a relation that takes
  more than half a second is said to be on its way in the message's place; the mode ends when the structure has no competency left; and a
  search whose only hit is the one already chosen shows nothing under its field, which is honest and says little.
- Settled after the reviews: a line held over a card that came there by itself relates nobody and says nothing until the pointer goes on; it is
  given up as the page turns narrow or wide, or the view changes; what is read of who is related wins over what this visit made; the search keeps
  its place, and what was typed in it, until it is closed, and ends right at its button, or at the line's end, where it opens upwards; with
  the search open the sentence tells no key; what a press does is told over a card that has no room under it; and in a low window the message
  about the last pair is one line, whose names are cut.
- With more than 1,500 relations (`LINKS_MAX`) only those of the current competency and of the one chosen are drawn meanwhile. The number comes
  from part 1's measurements, on a developer's machine.
- Weak, seen in the page without a site: beside the outline and on it the message about the last pair covers three rows until it is closed or
  20 s have passed; at 844 by 390 its one line still covers part of the card under it (some two fifths of the current one); a card reached by keyboard and left again can lie partly under the bar; on a phone, in Portuguese or with somebody chosen
  again, the bar has two lines, 119 px of 844.
- *Ctrl+Z* and *Undo* of the message offer the last thing done alone, as ever. The pairs before it are undone from the list of this visit, which
  is in memory: it goes with the framework, a *Refresh* or the page.
- Not looked at on a site: a finger, a pen, Safari, a screen reader over the mode, forced colours by the system, two people who relate the same
  two at once. `hub-relate` is in `shots.json`, to be taken on the demo site.
- The fleet's Design System (`moodle-dev`) has to follow in `canvas-links.md` (the bar's three places, the line's four looks, "related already"),
  `canvas-toolbar.md` (Relate's place and its word) and `node-card.md` (the dots, the one chosen, one that is refused).

**What S8's part 3 left.** A competency is given another parent as two are related: it and then the parent, by a line, by two presses or by keyboard, one
after another, in the same bar. The picking of a new parent, which was a mode of its own, is that mode for one move. The panel and the details of a
narrow page have no button that acts, and S8 is done.

- For the owner to confirm, each a small change: "Concluir" (E-1) here too; "pai" everywhere in Portuguese (E-2); a drag begins anywhere on
  the card and the child is always the first (E-9), where the board has the drag begin at the grey dot, which is drawn and is no aim of its own.
- Settled after its Behat: what lands while parents are changed is brought into sight by the least, where any other landing goes to the middle, since
  the next one to press is beside it; and one thing at a time takes the map somewhere (`travel()` of `useframing.ts`).
- Settled where neither the board nor the design says it: what lands of a move takes nobody back who chose the next one or walked on, and the
  message alone tells them, by the name of the one that moved; a mode begun for one move ends with one Escape; what Enter does is told in this kind alone, since in the other the bar says it;
  over both panes the bar is as wide as they are, so its buttons stay where they are whatever it says; on a phone the search, or *Move to…*,
  stands beside the sentence and the two choices under it.
- Settled after the reviews: two presses on one spot never join what came under the pointer by itself, and over both panes the bar keeps from the
  start the room of the buttons it gets once a child is chosen, two lines at 1024 px; the moves asked for after one that asks about a rule wait
  for its answer; a press beside that question leaves it open, and one that goes unanswered says who was not moved; one chosen below a
  competency that moves goes along with it; *Top-level* leaves the focus on the competency, as a place given in *Move to…* does. An arrow in
  the choice of the kind keeps the focus there, as section 18 of the design has it, though the sentence speaks of the arrows of the panes.
- For S9: the arrangement goes in the map's toolbar in a group before *Relate*. A map that grows downwards needs a joint of its own beside `jointOf()`
  (`connector.ts`), as it needs a line of the hierarchy.
- For S10: a simulation is a third `LinkKind`: its verdict, its act and its words in `linkmode.ts`. It has a segment only if it gets a row in
  `LinkKinds.tsx`; the bar, Escape, the picks, an item's actions, the narrow page and a drawing that waits ask the mode and not its kind.
- Weak, seen in the page without a site: on a small map the words of the card with the focus can cover the "Child" of the card under it; at 320 px
  the bar has three lines once a pair is related; the Relations lens keeps its legend while parents are
  changed, and no relation is drawn then; right to left, a message whose words are Latin has its end before its start.
- Not looked at: a real phone, a pen, Safari, a screen reader, the site itself with this version. `hub-change-parent` is in `shots.json`, to be
  taken on the demo site.

**What S9's part 1 left** (`2026100584`). Its design, and that of the two parts to come, is `s9-arrangements.md`. Past 200 cards the map makes only
those in sight, a crowd of relation lines is one path, and whatever leads to a card has the view go first, through the one door that S8 left
(`travel()`), straight there. From far away a card is its name and then its colour, a lens is a strip, and a card's toolbar stands at the map's foot. Measured on S0LOAD's shape (2,001 cards, 5,000 relations, all open, 1440 by 900,
one CPU, headless Chrome, production React, the family theme's sheet), the longest gap between two frames, the median of three runs on the
finished tree beside the version before it:

| | Before | After | Goal |
|---|---|---|---|
| Pan: median, p95 | 17, 50 ms | 17, 17 ms | 17, 20 |
| A branch closes, or opens | 383, 333 | 17, 17 | 50 |
| A card is pressed | 233 | 17 | 50 |
| Zoom, through every step | 183 | 17 | 50 |
| The Relations lens comes on | 500 | 17 | 50 |
| Everything opens: longest task | 325 | 71 | 80 |
| The same in "Both": longest gap | 750 | 117 | 120 |
| "Both": a branch closes | 467 | 50 | |
| 401 cards, 1,000 relations: a branch closes | 67 | 17 | 35 |

- For the owner to know: at 1366 by 768 a card with a branch open has lost its ID number and has a name of 10.7 px in place of 7.5, which costs one name of
  eight (in the title and the panel); `LINKS_MAX` went from 1,500 to 5,000, and with every one of them drawn the lines are a dark wall beside the cards.
- Settled where the design says nothing: the triangle of the findings stands over the edge of a card that shows its name alone; what a rule counts has
  an edge twice as wide; a finger has its toolbar at the foot under 75 % on a wide page too, since from 62 % down it has no button on a card; while a
  press picks or links, no branch is opened at the foot, but by a zoom or the arrows; a low window opens its map on one column.
- For part 2: the frames' layer has its number already; the far look of a domain and of a row is another there, with its numbers in the design; the arrow
  keys take their walk from what is drawn. A branch closed on a tall map still takes its card out of sight, and "Collapse all" may leave the
  map empty.
- For S10: at `names` and `blocks` its sign takes the strip's place.
- Weak: a key pressed in the third of a second that "Fit everything" takes, or in a step of the zoom, ends it half-way, at a zoom that depends on how
  fast the page is, since only React Flow knows where those two end (`to` of a way in `useframing.ts`); a legend that just fits its line takes a
  second one as its swatches lengthen from far away, so that a second "Fit everything" draws the map 2 % smaller (the Rules lens in English at 1366); while a pinch goes on the cards under the fingers keep what they showed at its start;
  first-level cards with closed branches nearly touch under 34 %; at 21 % with a lens most first-level names are cut; right to left the dots of a cut
  Latin name are lost or fall under the band; on a phone lying down the whole tree has two toolbars over it, one on the other; the strip on
  the middle step of a lens has 3.09 to 1 in core's dark mode, just enough.
- Not looked at: Safari, a real phone or finger, a screen reader on a map of thousands, a slower machine, the site itself. That a phone's page goes back
  after its keyboard is held by Jest and waits for one. `hub-far` is in `shots.json`, to be taken on the demo site.

**What S9's part 2 left** (`2026100585`). The map is arranged as columns or as a board by domain, chosen in its toolbar, by a command or in the view options, and
kept. The board draws every branch that was read, whatever the tree has open; it reads a level whole or not at all, up to 500 competencies. The cards glide by one
clock with the view. Measured in headless Chrome over the page without a site, with the family theme's sheet last:

| | Measured | Goal |
|---|---|---|
| 43 competencies whole at 1366 by 768, the map alone | 59.8 % (69 % at 1440 by 900) | 55 % |
| 2,001 competencies, the page opens on the board: longest task | 71 to 80 ms, the opening of the workspace itself; 71 to 83 in columns | no new one |
| 191 cards in "Both", frames while they glide: median, p95 | 17, 33 ms | 33 |
| The card one pressed, at every frame | 0 px from its place | 0 |
| A window of 643 by 290, the map free of what stands on it: board, columns | 80, 88 % (62, 72 before) | |

- For the owner to know: nothing closes on the board and choosing it opens nothing in the tree, where selecting does (A-8, V16); no toolbar on its cards, which
  stands at the map's foot (A-11, V21); *Expand all* and *Collapse all* are in the arrangement's menu when the map is alone (A-7); the page scrolls to the map for
  a press on *Map* in a low window.
- Settled where the design says nothing: the note folds beside the current one's toolbar on a narrow or a low map, where V15 would have it whole; a dark frame
  keeps its domain's colour with a line round it; changing the arrangement lets go of the first competency of a line that was let go of on nothing, and
  not of one chosen by a press; the bar's number is never less than what the tree has seen.
- Two reviews of the whole part, of its use and of its state, were mended before it went out: where a map by columns that comes late is first seen, a branch opened on
  the board, who is led to a card, a press in the glide, and a view kept in passing (`s9-arrangements.md`, 6 and 8).
- For part 3: `viewFor()` and `mapOrder()` take a branch alone already, and `lead()` asks them for whoever is led somewhere; `graph.ts` and the layouts draw from the
  structure's card still. `MapView.only` is carried over a redraw. What a third arrangement needs: a row in `ARRANGE_ACTIONS` and in `ARRANGE_LABELS`, its
  `shape`, and a word that `hub_map::ARRANGEMENTS` does not keep.
- For S10: on the board there is no line of the hierarchy to paint, and a row has room for one sign at its end.
- Weak, the worst first: in a low window the note's few words lie over a domain's ID number, and the folded sheet cuts the name to three or four letters;
  the grey frame drawn before the workspace still has a bar of two rows there, so the panes rise by 52 px; at 20 % on a phone "Fit everything" shows the
  beginning of a board of 2,001 with no name in it; at 320 px the card of an only domain is out of sight as the board opens; the column headings are at their last places from the first frame of a glide; back to columns from a board of 2,001
  the longest task is 18 to 24 ms, 5 more than without the glide; right to left, the dots of a cut Latin name fall at its other end.
- Not looked at: Safari, a real phone or finger, a screen reader, the low window right to left or in the dark, the site itself. The write of the choice was
  not proven in a real request. `hub-board` is in `shots.json`, to be taken on the demo site with the others: taken alone it leaves the board chosen for
  that user, which the next one in the file puts back.
- The Design System follows in its own pull request: `node-card.md`, `canvas-toolbar.md`, `canvas-links.md`.

**What S9's part 3 left** (`2026100586`). One branch alone on the map, and the network of relations as a third arrangement, for the visit. `viewFor()` decides where somebody is led who has no card.
`local_dimensions_get_structure_nodes` reads up to 120 competencies in one call, and everything that read several goes over it. Measured in headless Chrome over the page without a site, with the family theme's
sheet last: 120 of 1,366 related, of 1,800, open with no task of 50 ms in production React; a press on one of them takes 61 to 74 ms.

- For the owner to know: the network is not remembered (A-3), 120 cards at the most (A-13), *Change parent* leaves it (A-14), no picking there (A-15).
- For S10: marks go by id on the network too, where no line of the hierarchy is there to paint and a card has no button: its end is free. A card that is not in the tree is read by `onceThere()` before
  anything is done to it. A press that proposes a relation there draws the network anew around the same centre.
- The three older reading services of the tree admit a guest who was given the right, as core's own do and as the hub's category page does; they were left so. Changed in `2026100589`: the owner decided that the hub is not for guests, and its page, tabs and reading services refuse them.
- Weak: a star of thirty is two columns of fifteen, whole at 37 %; with the root text at 32 px a card of the network cuts the top of its name, as one in Columns does; at 20 % the names of those that are related
  have six letters; the cards do not glide from Columns to the network; a guest finds "The relations could not be read" there, since the insights refuse them.
- Not looked at: Safari, a real finger, a screen reader, forced colours, real numbers of relations on a real site. `hub-network` and `hub-branch` are in `shots.json`, to be taken on the demo site.

**What S10 left** (`2026100587`). A press marks a competency as if a person were proficient in it, and the cards, the rows, the lines, the legend, a list and the panel show what follows. `simulate()` is held by
43 cases that core runs as well. Measured in headless Chrome over the page without a site: a press on 2,000 competencies takes 32 to 45 ms in production React, with no task of 50 ms.

- For the owner to know, and small to change: readers have it (S-1); a press marks and does not select (S-2); any competency takes a mark (S-3); the lens alone does not begin it (S-4); there is no bar on the card (S-5);
  it has two doors board 17 does not have, in the legend of the lens and in the panel (Z11).
- Six words of the hub said more than core does. The three of the panel were mended. Left: "it repeats that child's result" of the structure check is true of a rule that completes only; the legend's "With a rule"
  counts rules of outcome None, which core never reads; the check has no finding for a rule that does nothing or gives a value that is not proficient.
- The window of the links does not say that a course completes a rule only where "Push course ratings to individual learning plans" is on.
- The last reading of the whole left, as it was before S10: a competency moved by Alt and an arrow past the end of what is in sight is not brought into it.
- Two reviewers read it: what was true as it was said and was not any more, what wrote under "nothing is saved", and what a low window hid is mended. Left on purpose: a rule of every child is judged by an old number of children
  when somebody else adds one, or swaps one for another, and nobody reads the parent again, since the insights bring the rules and not the children's ids (state5); and *Refresh* begins anew, without the mode and its marks (state8).
- Worth asking for later: *Mark every child* of a parent, and a person's own ratings as the start, which needs a service.
- Not looked at: Safari, a real finger, a screen reader, the site itself. `hub-simulate` is in `shots.json`, to be taken on the demo site.
- The Design System follows in its own pull request: `node-card.md` (the sign on the corner), `canvas-links.md` (a mode that marks).

**What a move costs.** Core has no "put it at place N". A drop is one call that sets the parent, which puts the
competency last, then one call per place upwards, in requests of at most 50 calls one after another. In a branch of 24 the
worst drop is 25 small calls in one request; in one of 300 it is 301 in seven, and the row says how far it is.

## 2. The owner's decisions, all accepted as recommended

| Id | Question | Recommendation |
|---|---|---|
| O1 | Does the panel keep an "Edit" button? | **No.** The panel only reads; the node acts. This is what ends the repetition |
| O2 | What does a click add to the three hover actions? | "Link courses and activities" and "Set the rule": the two one reads in the panel and then wants to change |
| O3 | The keyboard's double click | **Alt+Enter.** Enter already selects, F2 renames, and a plain letter would jump in the tree |
| O4 | Drag by the whole row, or by a grip as in classic? | **The whole row**, as core's course index does. A grip would take the room the name needs |
| O5 | Drag on the map too? | **Not now.** The map's places are computed, so a drop could only mean "new parent", and "Pick on the map" does that |
| O6 | Ask before each drop? | **No.** It moves at once and offers "Undo". It asks only when the move would erase a rule, which cannot be undone |
| O7 | Where the panel's width and state are kept | **In the core preference** the hub has already, through the web service. The tree's width, today in the browser's storage, moves there in S2 |
| O8 | What a reader sees for usage they may not read | "You have no access to the usage of this competency", in place of zeros |
| O9 | Pressing a related competency | **Goes to it**, as now. Classic opens a dialogue and stays |
| O10 | Pressing a row that has children | **Only selects**, as now. Classic also opens the branch; here the chevron and the Right key do |
| O11 | Export a framework without opening it | **Let it go.** Two presses switch to it |
| O12 | One Portuguese word for the relation | **"Relacionadas"**, core's own idea of it, in place of "referenciadas". And "Central de competências" in sentence case |
| O13 | One bar in place of the context line, the framework line and the workspace bar | **Yes.** It gives about 270 px of height back |
| O14 | Two values the Design System leaves open | A panel's header button standing alone: **32 px, no border**. A panel's padding: **16 by 20 px**. The boards draw them so |
| O15 | The Design System's D201 to D208 | Approve, or mark what to change, in the pull request |
| O16 | When Classic goes | Replaced by O24: **at the end of S6** |

### Second round, from the React Flow study

| Id | Question | Recommendation |
|---|---|---|
| O17 | The lists of use | **Settled by the owner:** up to five below, more in a window. The button's icon says which |
| O18 | Which arrangements? | **Columns, board by domain and network of relations.** Top down last, or never: it is for showing, and gets wide at once |
| O19 | Save the map as an image? | **Later, if you need to show a framework to people without access to it.** It needs one more library |
| O20 | "Change parent" by connector | **Yes, in S8**, beside relating. It moves the competency, so it can erase a rule, and asks first when it would. It amends O5, which refused dragging the cards themselves. Creating a child by dropping a connector on nothing, also in the prototype: **no**, the "+" does it |
| O21 | Order of the new stages | **S8, S9, S10**, after S7. S8 needs only S4, so it can come before S5 to S7 if relating matters more to you |
| O22 | Simulating a rule | **Yes.** It shows what completing certain children would do, and where a chain stops because an outcome only recommends or records |

### Third round, from the first look at the boards

| Id | Question | Recommendation |
|---|---|---|
| O23 | The full edit window in React | **React around it, core's form inside.** Written wholly in React it would lose the fields a site adds, the editor and the images, or need a new service for each |
| O24 | Move windows while Classic still uses them? | **Classic goes at the end of S6**, in place of O16. Then R2 moves each window once. Otherwise each lives twice |
| O25 | The lens button's icon | **Cards painted by a value**, which is what a lens does (board 13 shows three others). With a lens on, the button takes that lens's own icon |

## 3. What this changes in the November record

- **H6** ("no drag before the three command paths exist"): they exist since S3 of that work, so the condition is met.
- The panel's two buttons, "Edit" and "Add child", and its "More actions" go (O1).
- "Taken without asking" 4, 12 and 22 are replaced by the one bar and the framework's menu.
- H5 stands: rename and quick add stay in the tree only. H8 stands: no table.
