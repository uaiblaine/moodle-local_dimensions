# Learning plans in the Competency hub: UX and UI study (2027-01-01)

Status: approved by the owner on 2027-01-01, with all sixteen decisions of `plan.md` as recommended. When it was written, nothing of the plugin had changed. It brings the *Learning plans* tab
(`central.php?tab=plans`) to the pattern of the Competencies tab finished on 2027-01-01.

| File | What it holds |
|---|---|
| `README.md` | the answer in short, the findings, the click paths, the seven questions, what was not verified |
| `inventory.md` | everything the tab does today, with file and line, and its defects |
| `core-facts.md` | what core does to existing plans when a template changes, with file, line and test |
| `parity.md` | where each thing of today goes, and what leaves |
| `plan.md` | the stages, their gates, the owner's decisions, the proposals to the Design System |
| `canvas/` | the boards' pictures (`png/`) and the scripts that take them from the prototype |
| `prototype/` | the prototype's sources and build script (`dist/` is built, not kept) |
| `captures/` | the tab as it was on 2027-01-01 |

The forty-five boards are on a canvas: <https://claude.ai/artifact/NgyH3z529dF2Nu8mhMY49h>. The prototype, with ten guided starts on invented data:
<https://claude.ai/artifact/EzSAvPBZoKauXQ7S7UPFMG>. Every board is the prototype in a state, so the two cannot differ.

**How it was measured.** m503, local_dimensions 2026100588, the site's own theme, Portuguese, as an administrator, at 1440 by
900, 1024 by 768 and 390 by 844, light, and dark forced in the page. m503 has 37 templates and 241 plans. Only windows were
opened: nothing was saved, and the one preference that a press changed was put back. Code is read at `origin/main` 55ca9e23.

## 1. The idea in one paragraph

**The list finds, the item acts, the panel reads**, as in the Competencies tab. The list of templates takes the tree's place and
covers the whole site. The middle is where the work is: the template's competencies, its people, its courses and enrolments,
in three tabs and not in a window. The panel says what the template is and what its due date will do. The map, the lenses and
the simulation stay where they are: a plan is an ordered list, and there is nothing in it for them to show.

## 2. What the owner saw in the picture

| # | The point | Verdict | Evidence |
|---|---|---|---|
| 1 | The work starts at half the screen | **Confirmed, and worse** | At 1440 by 900 the first template is at 862 px and the first competency at 893, of 900 (`captures/01-main.jpg`; the page scrolls itself to show them). At the site's own context they are at 806 and 764. In the Competencies tab the workspace starts at 302 px |
| 2 | The context takes three lines | **Confirmed** | The switch, the category's field and the chosen category under it; then a fourth line with a count, *Import* and *Export* |
| 3 | There are several gears | **Confirmed: two, both open at first** | One over the list and one on the coloured head. Together they hold five switches, all off |
| 4 | The template's actions are far from it | **Confirmed** | They are in a bar at the page's foot, about 640 px under the name. Hiding is not among them: it is a field of the form |
| 5 | Counters and labels weigh the same | **Confirmed** | Nine pieces stand round the name: a badge, three counters and five capsules. The heaviest capsule is the display format, and the badge says *Enabled*, which 37 of 37 are |
| 6 | The largest template has 24 competencies | **Refuted** | The largest has 10. The 24 are plans, of *Warehouse operator readiness* |

## 3. Findings

Severity: **high** stops or misleads a task, **medium** slows it on every use, **low** is polish. "Board" is a picture of `canvas/png`.

### Finding

| Id | Finding | Evidence | Severity | Proposal | Board |
|---|---|---|---|---|---|
| P1 | One context at a time, and no way to see all. Whoever does not know a template's category has to try them | The 37 templates are in 16 contexts: 11 at the site and 26 in 15 categories, 14 of which hold one or two. Search reads only the rows of the context shown (`plans.js:151-169`) | high | The context gains *Whole site*, grouped by category; the search reads all of it | 01, 05 |
| P2 | The list says only the name and a number | Due date and identifier are behind a gear and a switch each, off at first. Active plans are not there at all | high | A quiet second line: competencies, active plans and due date; a cycle that ended says so | 01 |
| P3 | Choosing a template empties the search | Reproduced: one row with text, eleven after the press, the field empty (`plans.js:726-731`) | medium | The list does not go away when one is chosen | 05 |
| P4 | Filtering by competency is a tool of its own, closed by default | *Add to filter*, a field, a chip: three steps and 90 px of the list | medium | The one search finds competencies too; choosing one leaves the templates that use it | 05 |

### Understanding

| Id | Finding | Evidence | Severity | Proposal | Board |
|---|---|---|---|---|---|
| P5 | **Nothing says that the due date ends the plans.** On that day core completes every active plan, with whatever rating it has | `plan.php:549-553`, hourly task. Of the 6 templates of m503 whose date passed, none has an active plan left. The form calls it *Due date* and says nothing (`captures/07-edit.jpg`) | high | The panel says it; the form says how many plans a new date reaches, over the button | 01, 06 |
| P6 | "Plans" means two things on one screen | "2 planos neste contexto" counts templates, and hidden ones are left out; "Planos 9" counts people's plans | high | *Modelos* for templates, *planos* for people's | 01 |
| P7 | One thing has three names: *Prazo*, *Data de entrega*, and *due date* in the switch. So has the display format | `inventory.md`, 9a | medium | *Prazo*, everywhere the plugin writes it | 06 |
| P8 | A competency with no course looks like any other | 8 templates of 37 have some, in 28 places; *Warehouse operator readiness* has 8 of 8. To learn it, open each competency's card | high | "No course" in the row, and it is the way to mend it: a press opens the Competencies tab's own *Link courses and activities…*, which is in the competency's menu too. The check lists them all, each with the same way | 01, 03b, 03c, 15 |
| P9 | The structure is told by a capsule on every row, even when all are of one | 21 templates mix two or three structures, 16 do not | low | Only those outside the main structure name theirs; *By structure* groups them | 01, 04 |
| P24 | In the window that links courses, full and short name are not enough to tell one course from another | Found by the owner on the prototype, and true of the Competencies tab's own window: *Link courses* has the two names and nothing else (`search_linkable_courses.php:194-201` returns no address); *Linked* has *Open the course*, but only once the row is opened (`CourseActivities.tsx:299`) | high | The course's name opens the course in another window, with the icon that says so, in both tabs and wherever this tab names a course | 03c, 03d |

### Acting

| Id | Finding | Evidence | Severity | Proposal | Board |
|---|---|---|---|---|---|
| P10 | Each action costs a selection and a trip to the foot | Section 4 | medium | The row's toolbar, menu and double click; *Edit* and the menu beside the title, always in sight | 01, 02 |
| P11 | Removing a competency asks, though it can be undone; unlinking a plan does not ask, though it cannot | Core keeps the rating, and only the place is lost (`core-facts.md`, 1). An unlinked plan never goes back (7) | high | Remove at once, with Undo to the same place; ask before unlinking | 09, 12 |
| P12 | Nothing says what a change does to people | Adding or removing acts at once on every active plan; completed ones do not change | high | One line over the button, in every window that reaches plans | 06, 08, 14 |
| P13 | A deleted plan may come back by itself. The window says "on the next sync", without the way out | `core-facts.md`, 6: unlinking keeps it away, deleting does not | medium | The question says it and names the way | 12 |
| P23 | Nothing says where a new template goes, and core never lets it change place | `competency/classes/api.php:1917`. Today it goes to the context shown; with *Whole site* it would have to be asked | high | *Where it lives* is the form's first field, with no answer given for the person | 07b |
| P14 | Plans can be created after the due date, and are completed within the hour | Core's own pages refuse it; the plugin's two services do not (`core-facts.md`, 6) | high | The tab says so, holds the button and offers the way out | 10c |

### People and enrolments

| Id | Finding | Evidence | Severity | Proposal | Board |
|---|---|---|---|---|---|
| P15 | **Roles cannot be assigned from the hub.** The field that looks for a person never finds one | Reproduced on m503 (section 5) | high | Repair now, on every branch | plan.md, P0 |
| P16 | Four tabs in a window, over a list that goes stale | The head's counts do not change when it closes (`inventory.md`, 5) | high | Tabs of the middle pane | 10, 13, B |
| P17 | The users' table gives half its width to what does not vary | *Modelo* repeats the window's title on every row; *Coorte* and *Individual* are one fact in two columns; each row has two buttons with words, 18 on nine rows | medium | Three columns; actions on hover | 10 |
| P18 | Enrolment is arranged by competency, so a course appears once under each | In *Induction pathway 2026*: nine closed groups for four courses. To see what is set up: nine presses, and one more for the other method | high | One row a course, both methods side by side | 13 |
| P19 | The box of a closed group picks nothing | Reproduced: the box is ticked, *Apply* stays off (`captures/13-select-unopened-group.jpg`) | high | Goes with P18; until then, P0 | 13 |
| P20 | Courses skipped for lack of permission are not told | `inventory.md`, D7 | medium | The row says that this person may not configure that course, and has no box | 13 |

### Other widths

| Id | Finding | Evidence | Severity | Proposal | Board |
|---|---|---|---|---|---|
| P21 | On a phone the list, the head and the competencies are one column | At 390 px the first template is at 1,137 px and the first competency at 1,905 (`captures/14-phone.jpg`); the foot has five icons with no words | high | The list, then the template; details in a sheet | 27 to 32 |
| P22 | At 1024 px the first competency is at 1,123 px | `captures/11-1024.jpg` | high | The panel starts hidden under 1,180 px | 26 |

## 4. Click paths

Mouse only, the template in sight and not selected, fields typed not counted. "Now" was walked on the page or read from the code;
"proposed" was walked on the prototype. How often each is done is **not known**: no log of a real site was read, and the order below is an
assumption for the owner to correct.

| Task | Now | Proposed | Note |
|---|---|---|---|
| Find a template without knowing its category | 3 for each category tried, up to 16 places | 1 | |
| See which templates are overdue | 1 in each of 16 places | 0 | |
| Edit one | 2 | 1 | double click |
| See who has the plan | 3 | 1 | |
| Add a competency of another structure | 6 | 4 | the search reads every structure |
| Take a competency out | 4 | 2, or 1 with it in sight | with Undo |
| From ninth to second place | 1 drag, or 6 | 1 drag, or 5 | |
| Which courses does a competency have? | not there: a number only | 1 | |
| Link a course to a competency that has none | not there: the other tab, and finding the competency again | 2 | the alert, then *Link* |
| Hide | 5 | 2 | |
| See what is set up in each course | 13 | 2 | nine groups, two methods |
| Enrol the cohort in three courses | 10 | 7 | now says how many people it reaches |
| Attach a cohort | 4 | 4 | the new one says the effect before |
| Duplicate | 2 | 2 | |
| Delete one with no plans | 3 | 3 | |
| Open the import | 1 | 2 | rare, so it left the first line |
| From a competency to the templates that use it, and back | not there | 2 | |

## 5. Defects found on the way

They are of today's tab, and can be mended without this proposal (`plan.md`, stage P0).

1. **The person field of *Assign roles* finds nobody.** The service asks for the template (`search_assignable_users.php:103-106`), and the
   roles' field never sends it: no `data-templateid` in `roles_manager.mustache:43`, and none set by `roles_manager.js`. On m503 the service answers
   with people for template 9 and with none for template 0. Read in the source of 4.5, 5.1 and 5.2 too, where the three files are the same in this;
   not tried there. Mending the field alone would still leave out everybody who has a plan of that template.
2. The box of a group never opened picks nothing (P19). Reproduced.
3. Choosing a template empties the search (P3). Reproduced.
4. *Edit competency* is offered to whoever manages templates and not competencies; the form then refuses. Read, not tried.
5. A template just created is not the one shown. Read, not tried.
6. A hidden template's window promises plans that the task will not create. Read, not tried.
7. An empty template says "No competencies in this structure". Read, not tried.

## 6. The seven questions

1. **The real tasks.** Section 4. By what each costs today, the three that gain most are finding a template, seeing what is set up in its
   courses, and knowing what a change does to people.
2. **The views.** One: list, middle, panel. In the middle, the competencies have two orders, *the plan's* and *by structure*. Left out:
   *a map* (the plan has no levels; the way from template to competency to course is two steps, and the row opens the second); *lenses and simulation*
   (they paint rules, which a plan does not have); *a comparison always in sight* (on m503 a competency is in 1.3 templates on average, 3 at most, so the
   table would be almost empty). Comparing two to four chosen templates is worth a window, and comes last.
3. **Before changing.** What helps is the number of active plans reached and whether it can be undone. The texts follow `core-facts.md`.
4. **A check.** Yes: six kinds, each finding with a short way to what mends it (asked by the owner on 2027-01-01 for the competencies with no course, and
   given to all six, so that the list has one behaviour). On m503 today it would list 22 competencies with no course (26 have none, and 4 of them are completed by a
   rule over their children), and the 3 templates past their date that still have a cohort.
   Cohort members without a plan: none now. No template is empty there. Colours and identifiers were not counted.
5. **People, roles, enrolments.** In the middle pane, as tabs (board B shows the three places). Roles belong to a cohort, so they open from the cohort's row.
6. **What is shared.** `plan.md`, section 3.
7. **What leaves, what stays core's, what only the site's administrator sees.** `parity.md`.

## 7. What the critique changed

A fresh critic read all the boards against the inventory and the core facts, and found twenty faults. Their claims were checked at the source before they were taken. These changed the
design, and not only the drawing:

- *New* under *Whole site* put the template at the site without a word. It asks now (P23).
- Three offers to undo could not be kept: core refuses a due date that has passed, and attaching a cohort again makes the plans somebody deleted. Undo is offered only where it is exact.
- The phone had no way to half of the actions. The selected competency's are at its foot, and a person's and a cohort's in a menu of their own.
- *Received by* stated what nobody records: core keeps no origin of a plan. The column says which attached cohort the person is in now.
- The enrolments served one cohort only, and took both methods away at once. The cohort is chosen; the method is asked.
- The check told of one competency once for each template. It tells of it once.
- A template whose cycle ended was marked as a fault for ever. It reads *ended*, and is a finding only while a cohort is attached.
- The title had no actions, which were in a row that may be out of sight.

Left as they are, on purpose: the boards draw core's form in short (the description's editor, seven of the options folded), since the window will hold the real one, as
in the Competencies tab.

## 8. Not verified

- Real use: no administrator was watched, and no log read.
- Hidden, empty and hard to read templates, a large cohort and a long list of people, on a site: m503 and m503b have none, and none was created.
- The entry locked to a category, and a reader, on the page: read in the code only.
- Core's effects were read, and not run. Two matter to the design and have no core test: deleting a template "keeping the plans" when one is completed
  fails whole; duplicating one past its date is refused.
- A screen reader, right to left, touch. The prototype was walked by mouse and keyboard in Chrome: 37 checks, all passed.
- Dark was forced in the page, not chosen by the user's setting.
