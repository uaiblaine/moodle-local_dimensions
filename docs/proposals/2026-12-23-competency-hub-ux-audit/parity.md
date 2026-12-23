# Parity with the classic view, redone (2026-12-23)

Read from the code at `origin/main` 2026100558; the counts' lists, the classic selection and its footer were also
checked on the page. The November README gave ranges, not a list, so the G, F and S numbers here are this
document's. Plan templates (P1 to P28) are out of scope.

Files: S `amd/src/central/structure.js`, F `amd/src/central/frameworks.js`, C `amd/src/central/context.js`,
ST `templates/central/structure.mustache`, Foot `templates/central/structure_footer_actions.mustache`,
FT `templates/central/frameworks.mustache`, FFoot `templates/central/frameworks_footer_actions.mustache`;
H, P, O, N, Cmd are `Hub.tsx`, `Panel.tsx`, `Outline.tsx`, `Nodes.tsx`, `commands.ts` in `js/esm/src/hubv2/`.

Of 34 actions, 23 are the same or different by design, 10 are partial and 1 is missing. Every partial or missing
one has a place on a board or a line in `plan.md`, section 2.

## What the new view does not do, or does only in part

| Id | Action | Classic | New | What is lost | Destination |
|---|---|---|---|---|---|
| S7 | Drag to reorder, to nest, to take out | S:1145-1300 | none; H:3510 turns node dragging off | the gesture | board 3, stage S3 |
| S6 | Move to a chosen position | S:1026, Foot:64 | H:1229, one step at a time | jumping to a position | board 3, "Position"; S3 |
| S11 | See what uses the competency | `structure_detail_content.mustache:82,94,106`; S:1310-1340 | P:424-436, P:117-165 | a press on the number; the columns (short name, the activity's course, the template's status); links in a new tab | board 4; S2 |
| S12 | Read a related competency without leaving this one | S:1349-1352 | P:474-495 | classic opens its details in a dialogue; the new view goes to it | decision O9 |
| S13 | Search | S:356-418 | Search.tsx:196 | the ID number in the results | board 13; S5 |
| S15 | Open a branch by pressing its row | S:1687-1698 | H:1030-1041 | the press only selects | decision O10 |
| S17 | Display options | S:319-346, S:1729-1743 | O:608-636 | "Show the rule"; none at all on the map | board 13; S3 |
| S18 | Resize the panes | S:1421-1432 | H:3454 | the details pane | board 4; S2 |
| F1 | See the context's frameworks together | FT:77-105 | ST:151, P:366-405 | each one's description and size | board 13 (size and hidden mark), board 4 (description); S5 |
| F9 | Export any framework of the context | FT:89, F:345-368 | Cmd:147, H:2109, the one shown | the picker | decision O11 |
| S19 | Read the details | `structure_detail_content.mustache:44-115` | P:410-470 | the text colour; the coloured head | the text colour goes in "Appearance", stage S2; the head is dropped by design (a band in the tree and on the card says it) |

One more loss was found on the page: switching from the workspace to Classic drops the selected competency. The
address loses `competencyid`, and classic opens with nothing selected.

## Same, or different by design

| Id | Action | Classic | New |
|---|---|---|---|
| G1 to G5 | context, category, hidden categories, the remembered place, the locked entry | `contextbar.mustache:80-131`; C:241-431; `central.php:75-135` | the same page |
| F2 | create | FT:82, F:551 | `structures_menu.mustache:51` |
| F3 | edit, level names | FFoot:41, F:481 | Cmd:142, H:2093 |
| F4 | scale | F:105-130 | Cmd:143, H:2094 |
| F5 | show or hide | FFoot:45, F:389 | Cmd:144, H:2098 |
| F6 | duplicate | FFoot:49, F:408 | Cmd:146, H:2103 |
| F7 | delete | FFoot:53, F:453 | Cmd:148, H:2113 |
| F8 | import | FT:85, F:558 | `structures_menu.mustache:54`, H:2133 |
| F10 | show hidden frameworks | F:572 | `structures_menu.mustache:61` |
| S1 | choose the framework | ST:151, S:1552 | the same |
| S2 | add at the top level, or under the selection | ST:173, S:1718 | Cmd:156 and Cmd:126, two commands |
| S3 | add a child | Foot:47, S:1362 | Cmd:126, H:2015 |
| S4 | edit | Foot:43, S:1356 | Cmd:123, H:2009 |
| S5 | delete, with the check | Foot:68, S:864 | Cmd:140, H:1251 |
| S8 | rule | Foot:51, S:941 | Cmd:137, H:1148 |
| S9 | link courses and activities | Foot:56, S:1373 | Cmd:138, H:1171 |
| S10 | relate | Foot:60, S:1383 | Cmd:139, H:1198 |
| S14 | load more | ST:250, S:684 | O:396-414, H:689 |
| S16 | expand and collapse all | ST:202, S:642 | O:587-607, H:1760; from the palette alone when only the map shows |

## What only the new view does

Three layouts on one selection; an ARIA tree with its keys; the command palette; inline rename and quick add;
several competencies at once; the lenses; the checker; the impact shown before a delete; the summary of the
framework; the path of a competency; sections other plugins add; an address that follows the selection.

## A reader

Both views open for a person without `moodle/competency:competencymanage`, from the category only
(`helper.php:2915`). The new view hides every action from them, as it should. It shows 0 where the person may not
see the usage (finding U12), and it lacks for them the same lists, the rule option and the panel's width.
