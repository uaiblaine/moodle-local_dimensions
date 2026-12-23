# Plan: stages, gates and the owner's decisions

**State on 2026-12-23:** the owner accepted every recommendation of O1 to O16, asked for the study in `react-flow.md`
and for a prototype to try before anything starts. S8 to S10 and O17 to O22 come from that. Nothing is implemented.

Nothing here starts without the owner's yes. Each stage is one pull request that can merge alone and leaves the
hub whole. They run in order, because S1, S2 and S6 share `Panel.tsx`, and S3 to S10 share `Hub.tsx`.

## 1. Stages

| Stage | What goes in | What stays out | Gate |
|---|---|---|---|
| **S0** Repairs | U1's cut names (one CSS rule); U15, the count over "Check"; U19, one Portuguese term each | any change of layout | Tier 1: phpcs, phpdoc, grunt, the touched tests, a look in the browser |
| **S1** The node acts | Toolbar on hover, pinned on click; double click and Alt+Enter edit; right click opens the menu; the menu's 11 items; "+" on the framework's row; the panel loses its "Actions" (points 2, 6, 7; U3, U8, U9, U11) | the panel's new order; drag | Tier 2 with Behat |
| **S2** The panel reads | New order; the numbers open their lists, below for up to five and in a window for more, with the classic columns and a search; folded sections; no empty rows; width by drag and keys; hide and show; the framework's description; the honest answer for a reader (points 1, 3, 4; U12, U13, U16) | adding or removing links from the lists: that stays in its dialogue | Tier 3 with Behat: the usage service returns more, by capability |
| **S3** The tree moves | Row order and width; "Rule" back in the display options; drag and drop; "Position" in "Move to…"; undo (point 8; U1, U10) | drag on the map; dragging several at once | Tier 2 with Behat. Core's move services only, none of the plugin's |
| **S4** The map | The card; the canvas toolbar; the lens as a menu, its legend on the map; rule labels in their lens only; elevation and spacing tokens (U5, U6, U17, U18) | contextual zoom, focus on one branch: S9 | Tier 2 with Behat |
| **S5** One bar | Context, framework, search, views and tools on one line; the picker with each framework's size and hidden mark; ID numbers in the search; "Expand" (point 5; U2, U7, U14) | the administration's own rows above it, which are the theme's | Tier 3 with Behat: a count per framework is new SQL |
| **S6** Several, and the checker | Current against picked; the panel lists the picked; room for the dock; picking by area on the map; the checker as a list that leads to the node (U4, U21, U22) | new bulk actions, new checks | Tier 2 with Behat |
| **S7** Other widths and states | One view at a time and a bottom sheet on a phone; the shortcuts behind "?"; skeleton, empty, no result and failed states; a pass by keyboard, dark mode and right to left (U20) | drag by touch: "Move to…" does it | Tier 2 with Behat |
| **S8** Connect | Relating by connector, by two clicks and by keyboard; the search where a connector is dropped on nothing; relation lines with their own toolbar, drawn to closed branches too; "Change parent" (board 15) | kinds or directions of relation, which core does not have | Tier 2 with Behat. Core's relation services, and its move service for "Change parent", behind the same question as in S3. Needs S4, whose canvas toolbar holds "Connect" |
| **S9** Arrange | Board by domain, network of relations, and top down if O18 says so; the glide between them; contextual zoom; one branch alone; only visible cards for large frameworks (board 16) | places chosen by hand; a layout library | Tier 2 with Behat |
| **S10** Simulate a rule | In the Rules lens, children marked as proficient and what follows from it, by the rule's outcome: only "Complete" counts one level up (board 17) | saving a simulation; real learners' ratings | Tier 2 with Behat. The client's rule is checked against core's `competency_rule_all`, `competency_rule_points` and the four outcomes by a shared table of cases |

Every stage carries its strings in `en` and `pt_br`, a version bump, the changelog, the rebuilt `js/esm/build`, Jest
tests for its rules and at least one Behat scenario by keyboard. S2 and S5 answer the `secure-by-design` questions
in the pull request. No table, no tag, no release and no MDL Shield command.

**What each stage must prove about the keyboard**, since the tree's model may not change:

| Stage | Proof |
|---|---|
| S1 | the tree and the map stay one Tab stop each; the toolbar's buttons are out of the Tab order, and each of them is in the menu that Shift+F10 opens |
| S2 | the divider is a `separator` with a value; arrows move it, Home and End go to its ends, Enter hides and shows; hiding the panel never drops the focus |
| S3 | "Move to…" reaches every place a drag reaches; the result is announced; the focus stays on the moved row |
| S8 | two competencies can be related, and a relation undone, from the map with the arrows, Enter and Escape; the mode says it is on |
| S6 | picking never moves the panel's competency; clearing gives the focus back to the tree |

**A cost to know in S3.** Core has no "put it at place N". A drop is one call that sets the parent, which puts the
competency last, then one call per place upwards, sent as a single request (`repository.ts:219` does this already).
In a branch of 24, the worst drop is 24 small calls.

## 2. Decisions for the owner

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
| O14 | Two values the Design System leaves open | A panel's header button standing alone: **32 px, no border**. A panel's padding: **16 by 20 px**. The boards draw them so; they are not decided until you say so |
| O15 | The Design System's D201 to D208 | Approve, or mark what to change, in the pull request |
| O16 | When Classic goes | **Ask again after S6**, when nothing it does is missing |

### Second round, from the React Flow study

| Id | Question | Recommendation |
|---|---|---|
| O17 | The lists of use | **Settled by the owner:** up to five below, more in a window. The button's icon says which |
| O18 | Which arrangements? | **Columns, board by domain and network of relations.** Top down last, or never: it is for showing, and gets wide at once |
| O19 | Save the map as an image? | **Later, if you need to show a framework to people without access to it.** It needs one more library |
| O20 | "Change parent" by connector | **Yes, in S8**, beside relating. It moves the competency, so it can erase a rule, and asks first when it would. It amends O5, which refused dragging the cards themselves. Creating a child by dropping a connector on nothing, also in the prototype: **no**, the "+" does it |
| O21 | Order of the new stages | **S8, S9, S10**, after S7. S8 needs only S4, so it can come before S5 to S7 if relating matters more to you |
| O22 | Simulating a rule | **Yes.** It shows what completing certain children would do, and where a chain stops because an outcome only recommends or records |

## 3. What this changes in the November record

- **H6** ("no drag before the three command paths exist"): they exist since S3 of that work, so the condition is met.
- The panel's two buttons, "Edit" and "Add child", and its "More actions" go (O1).
- "Taken without asking" 4, 12 and 22 are replaced by the one bar and the framework's menu.
- H5 stands: rename and quick add stay in the tree only. H8 stands: no table.
