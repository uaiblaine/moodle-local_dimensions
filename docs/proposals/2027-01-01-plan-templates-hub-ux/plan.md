# Plan: stages, gates and the owner's decisions

**State on 2027-01-01:** the owner accepted the recommendations of all sixteen decisions, L1 to L16. P0 comes first.

Nothing here started before the owner's yes. Each stage is one pull request on `main`, with a twin for `MOODLE_503_STABLE`, that can merge alone and leaves the
tab whole. Only Moodle 5.3 and later, in React; no table; preferences in core's user preferences. Phone, dark, keyboard, waiting and failure belong to every stage and
have none of their own.

## 1. Stages

| Stage | What goes in | What stays as it is meanwhile | Main risk | Gate |
|---|---|---|---|---|
| **P0** Repairs | The role field that finds nobody, on 5.3, 5.2, 5.1 and 4.5; the closed group's box; the emptied search; the new template shown after saving; the words of P6 and P7; *Edit competency* only for whoever may. In the Competencies tab's window that links courses: the course's name opens the course (P24) | the look | the person search leaves out whoever has a plan, which is right for plans and wrong for roles: roles need a search of their own | Tier 3 with Behat: a service changes |
| **P1** The workspace | Bar, list of the whole site, middle with the competencies, panel; menus, toolbars, double click; hide, duplicate; address and return of focus. The windows of today open from the new menus | every window; order and removal as today | the list's service: rights for each context, unlisted categories, hidden templates, counts for a page and not for a row | Tier 3 with Behat |
| **P2** The competencies act | Drag, *Change position…*, Alt with arrows; remove and add with Undo; the window to add, over every structure; courses in the row; *Link courses and activities…* in the menu and on "No course"; *By structure* | | two people at once: core's reorder counts from the order before | Tier 3 with Behat: courses in the row are a read by rights |
| **P3** Edit, create, delete | The form in the React window with the effect over the button; the deletion's question | the fields, which are core's and the plugin's own | the effect's numbers are read again on the press | Tier 3 with Behat |
| **P4** People | The tab *People*; cohorts, assigning, unlinking, removing; roles over a cohort; what was P14 | enrolment in its window | 2,000 people: pages and totals from the server; identity fields by core's rule | Tier 3 with Behat, mini cluster: cron |
| **P5** Courses and enrolments | The tab, one row a course, both methods, the dock, progress in the row, what was skipped and why | | a course serves many competencies; each course has its own rights | Tier 3 with Behat, mini cluster: tasks |
| **P6** The check, and the two tabs joined | The six kinds, each finding with its short way to the mending; F8; from a competency to its templates and back | | the checker of the Competencies tab must not change | Tier 3 with Behat |
| **P7** Import and export | File, what changes, result, in the React window | the analyser, the lock and the fingerprints, untouched | long files: the page limit of 500 rows stays | Tier 3 with Behat |
| **P8** Several | Boxes, the dock: due date, hide, export, compare | | a due date for many reaches many plans: one question with the total | Tier 3 with Behat |
| **P9** The end of the old code | The AMD modules and templates nobody calls, their strings and their rules of style | | another plugin may call one: search the fleet first | Tier 2 with Behat |

**What depends on what.** P0 on nothing. P1 on nothing, and everything else on P1. P2, P3, P4, P5 and P7 may go in any order. P6 after P2, P8 after P3, P9 last.
The order above puts first what the audit found most costly.

**Time, my own.** Writing is about 7 seconds for each thousand tokens. I guess 150 to 400 thousand tokens for a stage with its tests, so 20 to 50 minutes of writing, and up to
twice that for P1, P4 and P5. The checks take longer than the writing: a matrix of four legs took about 40 minutes for the Competencies tab, and a stage needs at
least one, a mutation sweep and two installs. So a stage is two to five hours from start to installed if nothing comes back, and the whole is 25 to 45 hours of machine time, not
counting the owner's answers. The token figures are a guess; the rate and the 40 minutes are not.

**Every stage** carries its strings in both languages, a version bump, the changelog, the rebuilt build, Jest and PHPUnit tests, and a Behat scenario by keyboard. New services answer the
questions of `secure-by-design` in the pull request, and go into `every_door_test`. No tag, no release, no MDL Shield command.

## 2. What the server has to answer

| Read | For | Note |
|---|---|---|
| The templates a person may read, in a context or in all, a page at a time | list, search | one rule for the page and the service, as `framework_list` is; counts by `GROUP BY` over the page's ids |
| A template's competencies with their courses | middle | the courses by `competency_usage`'s rule, so that the number and the list agree |
| A change's effect: active, completed, cohorts | windows | read as the window opens and again on the press |
| The check | P6 | shapes in `core-facts.md`, 12; asked when opened, and not on every page |
| A template's people, a page at a time, with totals by state | P4 | exists; it lacks the totals, identity fields and the plan's address |

On a cluster: nothing is kept on a node. The counts are read from the database, since core changes plans without an event.

## 3. What is shared with the Competencies tab

| Part | Today | How |
|---|---|---|
| Window, question, popover, pick list, contrast panel, form window | know nothing of competencies, or only through a type | imported as they are |
| Context button and list, bar that measures itself, dividers | the same | the context gains *Whole site*, which the Competencies tab does not show |
| Menu, dock, list of keys | tied to `commands.ts` by its action names | the types become a parameter; behaviour and tests unchanged |
| The window that links courses and activities (`LinksWindow.tsx`, `uselinks.ts`) | takes a competency's name and a session, nothing of the tree; its opening is wired in `Hub.tsx` | imported as it is. It lists only the courses this person may link (`moodle/competency:coursecompetencymanage` in each course), so a template's manager may find it empty, and it says so. On closing, the row, the check and *Courses and enrolments* are read again. P24 is mended in this window itself, so that both tabs have it: `search_linkable_courses` returns the course's address, as `get_competency_links` does already, and the name is the workspace's own link out (`OutLink`, a new window, `rel="noopener noreferrer"`) in *Link courses* and in *Linked*, where *Open the course* inside the row then goes |
| Checker, panel's filling, usage buttons | written for competencies | the frame is taken out the day P6 needs it, not before |
| Tree, map, lenses, rules, linking | only for competencies | not shared |

The files stay in `js/esm/src/hubv2/` and the new ones go beside it, in `js/esm/src/plans/`, which imports from there. Moving 80 files to a shared folder first would break the patterns
of the mutation specs and bring nobody anything; it can be done at P9. Each change to a shared file runs the whole Jest suite of the Competencies tab. The bundle has
1.2 MB today; the tab must load its own part only, and P1 measures it.

**Between the tabs.** A competency's menu opens it in the Competencies tab, whose bar then shows *Back to* and the template's name; the list of templates in a competency's
panel, whose names lead nowhere today, leads here, with the same way back. Both are addresses, so the browser's own *Back* works too.

## 4. The owner's decisions

| # | Question | Recommendation |
|---|---|---|
| L1 | Where do the templates live? (board A) | **A**: a list always in sight. B hides 37 templates behind a press; C has no place for people |
| L2 | Does the context open at *Whole site*? | **Yes**, for whoever comes by the site's administration. The choice is kept. A category's entry stays locked to it |
| L3 | Where do people, roles and enrolments go? (board B) | **A**: tabs in the middle; roles in a small window from the cohort |
| L4 | Which views? | **One**, with two orders of the competencies. No map, lens or simulation |
| L5 | Does a template keep its coloured head? | **No**: a band in the list, and a sample with the contrast in the panel. The head is the strongest thing on the page and says nothing that helps |
| L6 | One word for the due date in Portuguese | **Prazo** |
| L7 | May a reader see people and courses? | **Yes**, where core's own pages let them. Today the services answer and the page has no way in |
| L8 | Refuse to create plans after the due date? | **Yes**, as core's pages do, in the window and in the service |
| L9 | Duplicating a template past its date, which core refuses | The copy **comes without a date**, and says so |
| L10 | Change the due date of several at once? | **Yes**, in P8: the change that comes back every year |
| L11 | Repairs of P0 before the rest, and on all four branches? | **Yes**: nobody can assign a role from the hub today |
| L12 | Does comparing go in? | **Yes, last**. If something has to leave, this is it |
| L13 | Keep the old tab beside the new one for a time? | **No**: P1 opens today's windows from the new page, so nothing is lost and there are not two tabs to look after |
| L14 | A new template under *Whole site* | **Ask where it lives**, with nothing filled in; core never lets it move |
| L15 | May I make test data on m503b, with the prefix `PLANUX`? | **Yes**: hidden, empty and overdue templates, a cohort of 2,000. Without it, P4 and P5 would be judged on nine people |
| L16 | The check's short ways. In the Competencies tab a finding only leads to its item and mends nothing | **Here each has a button**, as asked. Giving the Competencies tab the same would be a change of its own, after this one is seen in use |

The showcase of templates stays open (decisions D1 to D17 of 2026-11-09). Nothing here closes it: its state would be one more fact in the list's row and a line in the panel.

## 5. Proposals to the Design System

The next free number on `origin/main` was D229 on 2027-01-01; they are numbered when they are accepted.

| Proposed | What it says |
|---|---|
| D229, the list of containers | When a page edits one of many, and people compare them, they stand in a list and not in a picker: a 4 px band of its colour, the name, one quiet line with at most three facts, what is late in the warning ink with an icon. The open one has its actions beside its title, always in sight; its row has them on hover. Groups by context when several are shown. D213's picker stays for when one is worked on for long |
| D230, the effect line | A window that reaches other people says it in one line right over its buttons: how many, and what becomes of them. Information tone; the warning tone only for what is lost. It changes with the fields and is announced. With it, a completion of D226: Undo is offered only where it brings back exactly what was; otherwise the message says what cannot be restored |
| D231, a working pane with tabs | The parts of one thing (its items, its people, its places) are underline tabs of the middle pane, each with its count, and never tabs in a window |
| D232, an alert is a way | What is marked as missing or wrong on an item is a button for whoever may mend it: it opens the same window as the item's menu, says so in its name, and carries the window's icon. For whoever may not, it is words |
| D233, name only the exception | In a list where almost all share a fact, only those that differ say it |
