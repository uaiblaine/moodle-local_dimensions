Competency Dimensions (local_dimensions)
========================================

[![Moodle Plugin CI](https://github.com/uaiblaine/moodle-local_dimensions/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/uaiblaine/moodle-local_dimensions/actions/workflows/ci.yml?query=branch%3Amain)

See your learning path in a new dimension.

Moodle's competency frameworks and learning plans, managed from one hub and shown to learners as
something they can read at a glance. The plugin creates no database tables: everything it shows
and edits lives in Moodle's own competency data.

![The Competencies tab of a course category: one bar with the category, the structure, the search and the views, the tree of the structure's competencies with their rules, the same structure as a map, and the panel that describes the selected competency](docs/screenshots/hub-competencies.png)

Moodle's competency system can express a great deal: frameworks with scales and completion rules,
competencies linked to courses and activities, plan templates synchronised with cohorts, reviewers
assigned per cohort. Doing it through core means a dozen admin pages, and learners get a plain list
of competency names. This plugin closes both gaps on top of the same data:

- **The Competency hub** (`central.php`) gathers frameworks, competencies, rules, course and
  activity links, plan templates, participants and cohort roles on one screen, with every edit in
  a modal and no page reload. It opens at the site level or inside a course category, so a
  category manager runs the frameworks and plans of that category alone.
- **Two learner views** turn a plan into something to work through: the *Full plan overview*
  (every competency of the plan, with its courses, activities, rating and evidence) and the
  *Competency tracker* (the courses of one competency as cards with live section progress). Both
  share the fleet's *filter line*: scope, search, favourites, filter chips and the layout, on one
  line that folds down to a phone.
- **A visual identity per plan and per competency**: colours checked for contrast, card and
  background images, tags, a type label and a display mode, all as Moodle custom fields.
- **Report builder sources** for custom reports on competencies, course and activity links,
  ratings, learning plans and evidence, with the Dimensions custom fields as columns and filters.

Less plugin, more Moodle: the plugin uses what Moodle already stores and already knows how to do,
and avoids depending on non-core plugins wherever a native path exists.


Documentation
-------------

Full user and administrator documentation is available online in English and Portuguese:
**[Competency Dimensions Documentation (GitHub Pages)](https://uaiblaine.github.io/moodle-local_dimensions-docs/)**


The Competency hub
------------------

### One hub, two entries

![The hub opened from Site administration: the workspace's bar, and under it the list of the places the hub can go to, the site and the course categories, with a search](docs/screenshots/hub-context-switch.png)

**Site administration > Competencies > Competency Dimensions > Competency hub** opens the hub for anyone holding
`moodle/competency:competencymanage` at the site (site configuration is not required). The context, the
site or a course category, is chosen in the Competencies tab's bar and in the Learning plans tab's
*System / Course category* switch, and the hub remembers where you were: tab,
context, selected framework or template and display toggles persist per user, across sessions and
devices.

![A course category's More menu, open: it lists Competency hub beside core's Learning plan templates and Competency frameworks](docs/screenshots/hub-category-entry.png)

A **course category's More menu**, beside core's *Competency frameworks* and *Learning plan
templates*, opens the hub for a manager holding `competencymanage` or `templatemanage` in that
category only. It is locked to the category: no switch, the category and its subcategories listed
(as core's own category pages do), and nothing from that visit written into the remembered context.

The hub has two tabs: **Competencies**, the workspace described below, and **Learning plans**. The
framework's own management (edit, taxonomies, scale, visibility, duplicate, CSV export, delete) is on
the workspace's root, and creating or importing a framework is at the foot of the structures' list, which
the structure's name in the workspace's bar opens.

The workspace needs JavaScript. Until it starts, and where it does not, its place has a link to core's own page of the
context's competency frameworks, *Competency frameworks*, which asks for the same right; the plugin's own fields, usage and
relations drawn are not there. Meanwhile the place has the shape of what is coming, with the names of the context, the structure and the
view. After 10 seconds it says that this takes long. When the tab cannot be read, or the workspace does not start in 20 seconds, it says
so, and the page's context line comes back with *Refresh*.

An old address of the classic hub, which the workspace replaced, opens the workspace: `tab=frameworks` with the structures' list
open, `view=list` in the view last chosen. `classic=1` is ignored.

### The Competencies tab's workspace

One bar over the workspace has the context, the structure and its menu, the search, the views and the tools.
There are three views: **Outline**, **Map** and **Both** (the default). They are one workspace over one selection,
with the panel described below at their side; switching among them keeps the opened branches and the selection, and
does not reload the tab.

- **The context** opens a list with a search: the site, and the course categories by name. On a category's own entry
  it is the category's name and no button.
- **The structure's name** opens the list of the structures, fifty at a time, each with its ID number, its size and, for
  whoever manages it, whether it is hidden. Its search takes a name or an ID number, and Enter the first one found. Down
  goes into the list, where Up and Down walk the rows and Left and Right a row's buttons. A hidden structure is listed
  only to whoever manages it, once **Show hidden structures** is on; a link to one opens it for whoever reads
  competencies there. The three dots beside the name are the structure's menu, whatever is selected in the tree.
- **The search** finds a competency by its name or ID number, and says where it is.
- **The tools** are the lens, the check, the commands and **Expand the workspace**, which lays the workspace over the
  whole page until Escape or the same button gives the page back. Escape ends anything else first: a menu, a
  dialogue, a move being picked, picking by area, the picks. It lasts for the visit, from one structure to the next. On a
  narrow page it is not offered.

As the workspace gets narrower the bar's words give way one after another and stay as tooltips; under 816 px it is the bar of
"On a narrow page", below.

- **Outline**: the framework as a real tree (an ARIA tree view) of 36 px rows (48 px on a touch
  screen), indented by level, each with an expand chevron, the competency's colour, its name and,
  at the end, its number of children, its rule and, for the selected one, its related competencies.
  It is one Tab stop: the arrow keys walk it (Right opens a branch or goes into it, Left closes it or
  goes to its parent, Up and Down, Home and End; Left and Right swap in a language written right to
  left), Enter or Space selects, and typing a letter jumps to the next name it starts. A partly loaded
  branch ends in a "Load more" row, and one that could not be read has a row that says so, with **Try again**. **Expand all** opens every branch level by level and stops at
  500 competencies, saying so; **Collapse all** closes them all.
- **Map**: the tree as a canvas of nodes, below.
- **Both**: the outline at the left (360 px, less where the map and the panel need the room, resizable by
  dragging its divider or with the arrow keys, Home and End) and the map beside it. Selecting in the outline selects on the map and
  brings the node into view; selecting on the map scrolls the outline to the row.

Where the workspace itself is under 816 px wide, whatever the window's width, since the theme's drawers take their part of it, it
shows one view at a time: see "On a narrow page".

The map draws the selected framework's tree as a canvas of nodes: the framework at the left (at the right in a language written right to
left), a column per level, headed by the level's taxonomy term as the framework names it (core's own
words; a manager's pencil on a heading opens the framework's form, where the terms are edited), each
card with its name in two lines, its ID number and a small mark when it has a rule or related competencies. A
competency whose colour somebody chose has it as a band at the card's start, in the outline too. The button at a card's
end opens its children and says how many there are. Every line from a parent to a
child is alike, and dashed lines lead to the selected competency's related ones, as "Relations on the map" below tells; what a
lens adds is told under "Lenses". The tree loads lazily (25 children at a time). The item's actions are the hub's
own: edit, add a child, rule, courses and activities, relate, move (**Move to…**, or press it and then its new parent, as
"Changing parents" below tells), move up or down, and delete. The map is one Tab stop
too, walked by the same keys as the outline, each node named with its level, its position among its
siblings, its ID number, whether it is open, its children, its rule, how many competencies it is related to and its
relation to the selected one.

One line of tools stands at the map's foot: zoom out, the zoom in force (pressed, it goes back to 100 %), zoom in, **Fit
everything** and **Overview map**, which is hidden until it is asked for; then the button that says how the map is arranged and opens the
menu of that, which has **Expand all** and **Collapse all** too. Ctrl (Cmd) with the wheel zooms as well. The tools are one Tab stop after the map: Left and Right walk them, Home and
End go to the ends. A card the keyboard reaches is never left under them.

**The map is arranged in one of three ways**, by that button, by the commands or, on a narrow page, by **Arrangement** in the view options. The way
chosen is kept for the next visit, but for the network, and in a visit each goes back to exactly where it was left; only a competency selected since is brought into sight.

- **Columns**: a column per level, with what is open in the outline. It answers where a competency is and what is under it.
- **Board by domain**: a column for each first-level competency, in a frame of its colour, with all that is below it as rows. It answers what there is
  in all, and which domain has little under it. It shows what the outline has closed, so nothing opens or closes there, and it leaves the outline as it
  is; selecting a competency opens the way to it in the outline. Up to 500 competencies are read by themselves, a level at a time and never
  half of one; of a larger structure the map says how many are there, and the button at a row's end brings what is below it. A structure with one
  domain has its competencies as columns. Only the selected competency's relations have lines, and its tools stand at the map's foot. A board too
  large for the smallest zoom is seen from its beginning by **Fit everything**, and the map says that it does not fit.
- **Network of relations**: every competency that is related to another, whatever the outline has open, and a line for each relation. It answers who is
  related to whom, whatever the domain, which each card says in words; no parent is drawn, so **Change parent** goes back to the way there was before.
  Those that relations join stand together, the one with the most of them in the middle. Right and Left follow a relation to that side, the opposite key
  goes back, Up and Down go through the competencies group by group, and **Page Down** and **Page Up** from group to group. 120 are drawn at the most, those nearest
  to the competency that was selected as it was opened, and the map says how many there are. Selecting one opens the way to it in the outline. Nothing
  is picked there, and it lasts for the visit. **See as a network**, in the legend of the Relations lens, leads there too.

![Board by domain: three framed columns, one for each first-level competency, with the competencies below each as rows, a dashed line between two related ones, and the selected competency described in the panel](docs/screenshots/hub-board.png)

![Network of relations: three pairs of related competencies, each card with its ID number and its domain, and the line of the selected pair drawn darker](docs/screenshots/hub-network.png)

**Show only this branch**, in a competency's menu or in the commands, which a viewer who manages nothing has as well, leaves the map with that
competency and what is below it, in any arrangement; the network has those that the branch's own are related to outside it as well. What is over the map says **Only** and its name. The cross there, **Show the whole
structure** in the commands or Escape end it, and so does being led to a competency that is elsewhere, by the search, the check, the panel or a move;
the map says which, with a button that goes back to the branch as it was. The outline beside stays whole, and a competency selected in it that is in
another branch leaves the map as it is, with a word on it. The levels keep their real numbers, the numbers of a lens stay the whole structure's,
and **Next finding** goes through the branch's own findings first. It lasts for the visit: closing the map, a move of the competency and **Refresh** keep
it, and the page never opens with it.

![One branch alone on the map: the words Only Summative assessment with a cross over the map, that competency with its toolbar and its three children, and nothing of the other two domains](docs/screenshots/hub-branch.png)

The cards glide to their new places, and the one that was pressed stays under the pointer; with more than 200 of them, or for who asked for less
motion, they are there at once. No change leaves the map without a card in sight, but for a network of nobody. Who is led to a competency, by the search, the panel or the check, finds
the map as it was where that is in sight already. **Page Down** and **Page Up** go to the next and the previous first-level competency, in Columns and on the board.

As the map is zoomed out a card shows what can be read of it. From 62 % up that is all of it; under that its name, in letters as large on the
screen at any zoom, beside its band and the button that opens it; under 34 % its colour, and the first level alone keeps its names. The whole
name is the card's tooltip, and what a press, the menu and the keys do is the same at any zoom. What one presses to open a card is never
under 24 px on the screen, nor under 44 for a finger: where a card is too small for that, the button is in the selected card's toolbar. Under
50 % (75 % for a finger, and on a narrow page) that toolbar stands at the map's foot, beside the map's own, and covers no other card.

With more than 200 cards on the map only those in sight are in the page, so that a framework of thousands moves as a small one does.
Nothing else changes: the keys, the search, the check, picking by area, a line drawn past the edge and a press in the outline reach every
card, and the view goes there first. The page's own search (Ctrl or Cmd with F) finds what is in sight on such a map, and
every row of the outline.

**Delete** opens one small window at once, and checks what the deletion involves while it is there. When core allows
it, the window says how many competencies below go too, with their relations and their links to evidence of prior
learning, and whether the parent's rule is erased; the number is in the button, which no Enter presses by itself. That
is checked again on the press: when a colleague added one meanwhile, nothing is deleted and the window asks again with
the new number. When core would refuse (the competency or one below it is in a learning plan template, a learning plan
or a course, has a person's record or rating, or is a badge criterion) the window lists the reasons, with counts that
are exact only for a site-level manager (a course category's manager sees which reasons apply), and what helps: **See
where it is used** opens the list of the courses or templates or, for a branch, turns the usage lens on and opens what
holds the competencies in use (the first twenty: the others are marked as their branches are opened), and **Hide
structure**, where people have records, takes the whole structure out of what can be linked, with an Undo. A deletion
has none: core cannot bring a competency back. Afterwards the focus is on the next competency of the same parent. A
deletion the server has not answered for eight seconds can be left; what became of it is told in the workspace's
message. **Delete structure** asks in the same way.

#### The panel

The panel at the side reads; it holds no action on the item. For a competency it shows, in this order:

- its level, ID number and name, and where it is;
- **where it is used**: how many courses, activities and plan templates. Up to five are listed under their number;
  more open in a window with a tab for each kind, a search and a heading that sorts, a hundred rows at a time. A course
  or an activity opens in another tab;
- **how it is completed**: what its rule asks of its children, and what happens when they give it, also when that is a value of the
  scale that is not proficient;
- its description, and its related competencies, each a button that goes to it;
- folded, each with its value in the row: the scale with its values, the appearance with the contrast of its two colours,
  and the sections other plugins add.

What is empty is not shown. The list you open and the rows you unfold stay so from one competency to the next.

**What each viewer is told of the usage.** A course counts for who manages its competencies
(`moodle/competency:coursecompetencymanage`) and can still enter it as staff; an activity, when its course counts and shows
it to them; a plan template, for who may read it, and a hidden one for who manages it. Whoever has access to none of a kind
reads that in words, never a zero; whoever has access to some reads "Counts only what you have access to.", whatever the
numbers are, so that nothing tells how much was left out. The activities are read from up to 200 courses at a time: when
there are more, the number carries a "+", and the window reads the next courses when asked.

**Its width and its place.** Drag the divider at its edge, or focus it: the arrows move it 24 px, Home and End go to 280 and
640 px (less where the tree and the map need the room), a double click gives back the first width. Enter there, or the
panel's » button, hides it; the button left in its place shows it. Both widths and whether the panel is hidden are kept in
`local_dimensions_central_display`, with the hub's other display choices. A hidden panel shows itself for the structure
check and for a lens's list, each with what is looked at from it, and for a move being picked, and is hidden again after.

#### On a narrow page

Under 816 px of workspace, as on a phone, on a tablet held upright or on a desktop page made twice as large, the same workspace has
another shape. Nothing of it is written down: a wide page shows again the view that was chosen there.

<img src="docs/screenshots/hub-narrow-tree.png" alt="The workspace on a phone: the structure, the two views and the search in two lines, the outline alone, and what is selected with its three counts at the foot" width="300">

<img src="docs/screenshots/hub-narrow-sheet.png" alt="On a phone: the details of a competency in a sheet that rises from the foot, with its counts, how it is completed, its description and its related competency" width="300">

- **One view at a time**, the outline first. **Outline** and **Map** in the bar change it, for the visit. A page that is turned while a
  name is being typed keeps the words.
- **The bar is two lines**: the structure with its menu, and the views, the search and **View options**, the three dots at the end. That
  menu has **Pick several**, the lens, the check, the display options with **Expand all** and **Collapse all**, the context, the commands and
  the keys. The second line stays at the head as the page scrolls, and the first one with it while the keyboard is on it.
- **At the foot stands what is selected**: its level and ID number, its name, and how many courses, activities and plan templates it is
  used in. A press on it, or a drag upwards, brings the panel up as a sheet. So does **See the details**, the first item of an item's
  menu; for whoever only reads it is the only one. Selecting never opens the sheet. Its cross, Escape, a press beside it or a drag
  downwards puts it down.
- **The structure check, a lens's list and the picks open in the sheet too.** What is pressed in one puts the sheet down and goes to its
  competency, and the foot has the way back, as **Back to the 3 findings**.
- **Pick several** has a press pick a competency or let it go, and the foot says how many. **Actions** has what may be done to them.
  **Done**, **Clear selection**, Escape or the same item ends it.
- **The map opens on one column**, at a size that can be read: the first level, or the one of what is selected. Its tools are zoom out, zoom in and
  **Fit everything**, which leads to the whole tree and, pressed there again, back (**Go to the current one**). Under 75 % the selected
  card's toolbar stands at the map's foot, where it covers no other card. A phone lying down, whose window is low and not narrow, opens its map on
  one column too. A board opens over one domain, and what it says of itself folds to a few words beside that toolbar, a button that unfolds them.
- **While competencies are related, or given another parent,** the foot says so and what to do now, with **Done**; once one is chosen for
  another parent, with **Top-level** and **Move to…** too.

In a window under 480 px high, as with a phone lying down, the bar and the map's foot have one line each, a press on **Map** brings the page to the map, and the sheet is as tall as the window: the list that was
left is opened again by the button that opened it, and **Top-level** is in **View options**. Where a finger points, every button is 44 px, but for the switch and the
wide bar's tools, which are 36 in a strip of 44. Everything a finger or a drag does a key or a button does as well.

#### While something is read, is empty or fails

What waits, what is empty and what failed say so where the thing itself would be, and the rest goes on working.

- **A branch** has a turning ring while it is read. One that could not be read is a row of the outline and a card of the map with **Try
  again**, reached by the same keys; closing the branch forgets it. **Expand all** asks for it once more, and says how many it could not
  load. **Refresh** opens the other branches again and keeps what was selected and picked in them.
- **The search** says that it is searching, that it found nothing for those words, with **Clear the search**, or that it could not be made,
  with **Try again**. The commands' list never says that there is none before it knows.
- **A structure with no competency** says how to start, by the name its first level has, with **Add competency** and, for whoever may make
  structures, **Import from CSV**, which makes a structure or updates the one with the file's ID number. Whoever only reads is told that it
  is empty.
- **A context with no structure** says which context it is, and offers a new structure and the import or, to whoever only reads, another
  context. A hub opened from a category's own menu stays there, and offers no other.
- **An address to a competency that is not here** opens the structure it names, if there is one, and says, once, that the
  competency could not be found. It says the same of one that was deleted, of one of another structure and of one that you may
  not read.
- **The workspace itself**: when its words do not come it offers **Reload the page**; when it cannot be drawn it offers **Refresh the
  tab**. What was saved is safe in both.

A screen reader hears of a wait only once it has lasted half a second, and of a failure at once.

#### The competency's form

**Edit** and **Add competency** open Moodle's own form in a window of the workspace, with the text editor, the two
images and every custom field, those your site added included: Moodle draws, checks and saves it. **Save changes** and
**Cancel** stay in view while the form scrolls. Escape, the cross and **Cancel** ask before they lose something that was
changed, in a small window over the form, and ask nothing otherwise. A value the server refuses is shown on its field, which takes the focus, and nothing
typed is lost. A save the server has not answered for eight seconds can be left, after a question: it may still go through.
Adding under a competency with a rule, which core would reset, asks before the window opens; choosing another parent in
the form says which rules would go. If another manager moved the competency while the form was open, saving leaves it where
it is now, unless you chose a parent yourself: then the form asks once more. It also asks once about a rule set meanwhile
on a parent the save would reset. Adding under a competency that was deleted meanwhile opens nothing: the hub says so and
takes it off the tree. When the structure cannot be read at that moment nothing is opened either, and nothing leaves the tree. The two images stand under the colours, before any section your site added. The **Learning plans** tab opens the same form in Moodle's own
dialogue.

**Edit structure** opens the framework's form in the same window, with a link to the scales page for who may open it, and
**Configure scale** opens it at the scale, **Level names** at the first level's. **New structure** opens it empty. The form's own
**Configure scale** button opens a small window over it, a line for each value of the scale with its **Default** and its **Proficient**
mark. **Apply** puts the marks in the form, which saves them. A column without a mark is said under the values; a default that is
not proficient, which a rule would give without completing anything, and a scale that ratings were given on are told and stop
nothing. Another scale clears the marks. A framework that somebody else deleted meanwhile is said to be gone, drawn or saved, and nothing is
made in its place. So is a course category: what was being made or imported for it, a framework or a learning plan template, is not
made at the site.

Beside the background and text colours, in every view and in a template's form, a panel measures their contrast as you type:
the ratio, rounded down, a verdict, what it means for who reads, and WCAG 2.2's levels AA (4.5:1) and AAA (7:1, optional).
Below AA it offers the nearest shade of the text and of the background that would pass, and **Apply** writes it in the field.
A field left with a text that is no colour says so, and so does the panel. It only advises: any colour can be saved.

#### The framework on the root

The framework is the root of the outline and of the map. Selected (as it is when nothing else is), the
panel shows its name, ID number, visibility, context (the site or the category) and description, then
its summary: the findings of the structure check, the competencies with a rule and the related pairs,
each a button that leads there. The taxonomy term of each level and the scale, with its default value and
the ones it counts as proficient, are folded under it.
The root's toolbar holds **Edit structure** and **Add competency** (its row always shows the "+"), and its
menu, besides, **Level names**, **Configure scale**, **Hide structure** or **Show structure**, **Duplicate**, **Export to
CSV** and **Delete structure**, offered to whoever manages competencies in the
framework's context. After an edit the tab shows the same
framework again with the branches that were open and the selection; hiding and showing change it where it stands,
with a message that says what hiding does and undoes it; a duplicate's copy is listed in
the structures' list. In that list each framework somebody manages has the same actions on its own row, but for adding and
exporting, which are the open one's: three buttons, **Alt+Enter** to edit it and **Shift+F10** or a right click for its
menu. **Delete structure** says how many competencies go with it; one with a competency in use is kept, and can be
hidden from there. When it is the one shown, **See where it is used** marks its competencies in the same way; it is not
there when only people's records or badges keep the structure, which no lens marks. After a delete the tab shows the
first framework of the context, or says there is none. The foot of the structures' list holds **New structure** and **Import from CSV** (each then shows the
new framework), **Show hidden structures** and **Manage scales** (the scales page, for whoever may open it);
the palette offers the first two as well.

#### Lenses and the structure check

The **Lens** button in the workspace's bar opens a menu that puts one question at a time to the same tree: **None**,
**Usage**, **Rules** or **Relations**. Each lens says its answer in words as well as in the drawing: a
line under each card's name, a quiet mark at each outline row's end, and the same words in what a screen
reader reads of the card and the row. No answer is given
by colour alone: an unused competency has a dashed edge, a rule that can never fire a dashed warning
edge and a triangle, and a rule or a relation an icon. From 62 % down, where a card has no words for it, a strip along its foot says it by its
length: a third, two thirds or all of the card, dashed for a rule that can never fire, and the legend's samples have the same strips. What only counts
towards a rule has none, and an edge twice as wide. A lens
paints in blue-green steps, never in the colour of what is selected, and changes neither the view nor the panel.

- **Usage**: each competency's own use (a parent's does not add its children's), counted by courses,
  activities, plan templates or learning plans, in four steps (none; 1 to 2; 3 to 5; 6 or more). What is counted is chosen in the
  same menu, which turns the lens on with it, and stays chosen for the visit.
- **Rules**: each rule on its parent ("6 of 8 points" for a points rule, "All children"), what each child gives and
  whether it is required, the line to each child the rule counts, and a rule that can never fire.
- **Relations**: every relation between two competencies of the framework has a line, to closed branches too ("Relations on the
  map" below); a competency with related ones that are not on the map says so ("1 of 2 off the map").

**Its legend** stands at the map's foot, or at the outline's when no map is drawn: what each look means and how many competencies
of the whole framework have it. On a map narrower than 400 px, and on a narrow page, it is folded to its name, a button that opens it.

**Its list**, behind **List** in the legend, opens in the panel: the unused competencies, the rules (those that can never fire
first) or the related pairs, fifty at a time. It finds what the map does not draw while its branch is closed. A name in it
selects the competency and takes both panes to it, and the panel describes it with **Back to the list** over its name, which
returns to that name, as **List** in the legend does. A competency that was deleted meanwhile is said to be gone, and the list
stays. What is selected anywhere else, another lens and **Close the list** end it. The rules and the related pairs of the
framework's summary lead to these lists too.

![The structure check in the panel: three competencies not used, each finding a button that goes to its competency, and what was looked for and not found](docs/screenshots/hub-check.png)

**Check** in the bar (with the number of findings) opens the structure check in the panel: rules that
can never fire, rules over a single child or over no child, competencies no course, activity,
template or plan uses, missing ID numbers, empty descriptions, and custom colours whose text is hard
to read. Each kind is a part of the list that opens and closes, with what it means, and its findings
in the order of the tree, by first-level competency, fifty at a time. A finding is a button that goes
to its competency: it is selected in both panes and takes the focus, so its own menu mends it, and
the list says which action does. **F8** and **Shift+F8** go to the next and the previous finding from
anywhere in the workspace, say which one it is, and go on from the same place once one was mended.
Selecting anything else describes it, with **Back to the findings** over its name (and in the
commands); the list is as it was left. Its cross and **Check** end it. **Check again** reads the
framework afresh; the answers are also read again after any change made in the workspace. While a delete or a move waits for its
answer, the competencies it touches are outlined on the map and in the outline.

What each viewer is shown: a viewer holding at the site every capability core's own usage lists ask
(course and activity visibility, template management, plan reading), with no role on the site refusing
one of them anywhere, sees exact counts; a manager of the framework's competencies who lacks one of
them, or on a site where a role refuses one, sees only whether each competency is used, and the
panel says so; a viewer who only reads the framework is told that usage is not shown, and the check
lists no unused competency. The rules, relations and other findings are shown to whoever may read the
framework. The chosen lens is remembered in `local_dimensions_central_display` and carried by the
address (`&lens=usage`, `rules`, `relations`).

#### Simulating a rule

**Simulate a rule** answers what the rules of a framework would do before anybody is rated by them. It is in the **Lens** menu, in the
legend of the Rules lens, in the panel under how a competency is completed, and in the commands; on a narrow page it is in **View options**,
under **Lens**. No mark is saved, and it is in no address and no preference, so whoever sees the framework has it.

![A rule simulated: two children of Summative assessment marked as proficient in the outline and on the map, and the bar, the card and the panel that say that its rule is met with 2 of 2 points and asks for a review](docs/screenshots/hub-simulate.png)

While it is on, a press on a card or a row, or Enter, marks that competency as if a person had been rated proficient in it, and takes the mark
off again. It selects nothing, so the panel goes on describing the parent whose children are marked. What follows is worked out as the platform
does it: a rule that is met and is set to **Mark as complete** completes its competency when the scale's default value is a proficient one, and
the rule above is looked at next. One that asks for a review, adds evidence, does nothing or gives a value that is not proficient ends the
chain there. It holds for **a person not rated yet**, as what stands over the map says all along, and only while it is true: when a
rule or the children change meanwhile, what follows now takes its place.

- **Each card and row has a sign of its own shape**: a full circle with a tick where the person marked it, a ring with a tick where its rule
  completed it, a ring with a square where the chain stops, a circle with an exclamation mark where a rule has enough points and lacks a required
  child, and an empty ring for the rest. A card says how far its rule is ("3 of 5 points so far", "Asks for a review · 3 of 3 children"), and a row
  keeps those numbers. On the map in columns a wide line leads from what is done to its parent, and a bar crosses the line above a competency
  where the chain stops. The legend counts the first three, and the fourth and the rules that can never be met while there is any.
- **What follows**, a button with a number, lists the parents the marks have reached, each chain from its lowest one up: what came of the rule,
  which required children are missing, and how many children are not loaded. A name goes to its competency. Where the chain stops, **Mark as rated
  proficient** shows what would come after it, and **Take the mark off** takes that back. Whoever manages a competency has **Set the rule** there. That is
  no simulation: it changes the rule for everybody, as its window says, and what is saved is judged at once. Nothing else of the framework is changed or
  undone meanwhile.
- **In the simulation**, in the panel, says the same of the selected competency.
- **Start again** takes every mark off. **Leave the simulation**, one Escape, another lens, **Relate** and **Change parent** end it, and the marks
  are back when it begins again in the same visit.

#### Relations on the map

A dashed line joins two related competencies: the selected competency's, and with the **Relations** lens those of the whole
framework. When one of the two is in a closed branch, or not loaded yet, the line is dotted and leads to the nearest card above
it that is drawn; the relations that then join the same two cards are one line. With more than 400 lines at once they are drawn
thin and solid, but for the selected competency's.

![The Relations lens: related competencies painted, dotted lines to closed branches, and the toolbar of one line with the names of the two, Open the branches and Undo relation](docs/screenshots/hub-relations.png)

A press on a line, or within 12 px of it, opens its toolbar: the names of the two, each a button that goes to its competency, and
**Undo relation**. It asks nothing, since **Undo** in the message, and Ctrl+Z, give the relation back. The two cards are marked
meanwhile and the other lines go faint. A line that stands for several relations lists them, each with its own undoing, and **Open
the branches** takes the map to where they are, also when somebody moved one of them since; a map that shows as many competencies
as it can says so, and leaves the toolbar open. Where several lines are within reach of the press, "1 of 3" goes on to the next, and
the toolbar stays under the pointer until the map moves. It covers neither of the two cards where the map has a place that does not.

By keyboard, **Relations on the map** in a competency's menu, and in the commands, opens the first of its lines: Left and Right walk
the toolbar, Enter does what a button says, and Escape gives the focus back to the item. On a narrow page the outline has it too: the
map is drawn for it, once there is a line to show, and Escape or undoing goes back to the outline. Under 75 % (50 % for a mouse on a wide page) the toolbar stands at the
map's foot, in the place of the selected card's. It closes as the details, a list of the bar or **Pick several** come. A reader has the lines, the
names and the command, and undoes nothing. Two are related with **Relate**, below.

#### Relating competencies

![Relate: the bar says to press the competency to relate to Gives actionable feedback, whose card is marked First, and every card has a dot at each side to draw a line from](docs/screenshots/hub-relate.png)

**Relate**, the last button of the map's toolbar, turns on a mode that relates two competencies at a time, and a bar says that it is on and
what to do now. The bar's other choice, **Change parent**, is told below. **Relate to another competency** in a competency's menu turns it on with that one chosen, and **Relate competencies** in the
commands does so with the outline alone too. Only who may manage the framework's competencies has any of them. There are four ways, with
the same result:

- **Drag from one card to another**, with a mouse or a pen, from anywhere on the card or from the dot on its side. The line and its words
  say what letting go does. Let go of on the empty map, it opens the search. Escape gives it up. Held near an edge, it moves
  the map on. When a branch opens and another card comes under a pointer that is still, letting go there relates nobody.
- **Press one, then the other**, on the map or in the outline. It is the way of a finger, which goes on moving the map when it drags.
- **With the keyboard**, the arrows walk and Enter chooses one and then the other.
- **Search…** finds either of the two by its name, in a branch that is closed too, which stays closed. The list stays open, so that one
  competency is related to several, one press each, and says which are related to it already.

Two that are related already open their line instead, with **Undo relation** in focus. After each pair **Relate another to "…"** chooses the
first of it once more, and a button that counts the pairs made in this visit lists them, each with what undoes it, for as long as the
same framework stays on the page. Every relation of the framework has its line meanwhile, up to 5,000; with more, those of the selected competency
and of the one chosen. **Done**, the button again, Escape or **Stop relating** in the commands ends it; with one competency chosen the
first Escape lets go of it. The framework itself is not related to anything, nor is a competency whose move is being saved. The view can
be changed with the mode on.

What was related is read in the same request as the change, right before it and right after it, so an **Undo** is offered only for
what that press did, and of a relation somebody else made or undid meanwhile it says that it was so already.

#### Changing parents

**Change parent**, beside **Relate** in the same bar and in the commands, gives competencies another parent, one after another: the first one
chosen is always the child, and the second its new parent. Changing from one to the other lets go of whoever was chosen. The ways are those
of relating:

- **Drag from a competency to its new parent**, on the map. The line is drawn as those of the hierarchy are, to the parent's side, and its words
  say the place: "Child of Teaching and learning, last". Let go of on the empty map it opens **Move to…**, and never makes a competency.
- **Press the competency, then its parent**, on the map or in the outline, by mouse, by finger, or with the arrows and Enter. The card
  that has the focus says what Enter makes of it.
- The framework's own card or row, or **Top-level** in the bar, puts it at the top level.
- **Move to…** in the bar has the search, for a parent that is not in sight, and every position. **Pick on the map** in it leads back.

The one chosen carries the word "Child", and what cannot be its parent is faint and says why: what is under it, the parent it has, or
the top level for one that is there. No line of a relation is drawn meanwhile. A competency goes to the end of its new parent's children.
When the move would erase the rule of a parent, **Move to…** opens filled in and asks first; a press beside it leaves it open, and closed with no
answer it says that the competency was not moved. The next one can be chosen while a move is being saved: what lands then takes nobody back, and
the message names who moved. The moves asked for after one that asks wait for its answer. **Undo** and Ctrl+Z give the last one its place back. **Done**, Escape or **Stop changing parents** in
the commands ends it. **Pick the new parent on the map**, in the commands, is for the selected competency alone, and ends with its move.

#### Commands and keys of the workspace

![The list of keyboard shortcuts in two columns: moving around, acting on the item in focus, picking several, finding and checking, the map and its panes, relating and changing parents](docs/screenshots/hub-keys.png)

Every action is in three places that run the same thing: the item's own toolbar, the item's menu and the
command palette. The panel only describes. Hovering a card or a row shows its toolbar: **Edit**, **Add
child** and the "more" button, which opens the menu. On the selected item it stays, and on the map, or in
the Tree view, **Link courses and activities** and **Set the rule** join it (**Set appearance** is in the menu alone); beside each other, the tree
and the map show it on one side only, where the pointer is on the item or where the viewer last acted. The
toolbar is hidden while competencies are picked and while **Relate**, **Change parent** or a simulation is on. A row whose name the
buttons would leave no room for shows only the "more" button (and the root its "+"), so its name can be read and its middle still selects
it. Every action of the toolbar is in the menu too, for the keyboard. A viewer who may not manage a competency is offered none of them on it
but **Relations on the map**, in the commands, and its keys and gestures do nothing; core checks the right again on every change.

**Keyboard shortcuts**, the question mark in the bar, opens the list of the keys, and of what the mouse does beside them, for who is
looking: a reader's has none that changes anything, and a Mac's has its own caps. **?** opens it too, on an item of the outline or the
map and on the bar's buttons, and so do the commands. On a narrow page it is an item of **View options**.

| Where | Key | What it does |
|---|---|---|
| Anywhere in the workspace | Ctrl+K (Cmd+K on a Mac), or **Commands** | The command palette: the actions on the selected competency, "Go to" a competency by name or ID number, and the views, the lenses, Check structure, Expand all, Collapse all, Add competency, the framework summary, **Refresh** and **Expand the workspace** |
| | F8, Shift+F8 | The next or the previous finding of the structure check: its competency is selected and has the focus |
| On an item of the outline or the map, or a button of the bar | ? | The list of the keys |
| On an item of the outline or the map | Shift+F10 or the context-menu key, or a right click | The item's menu (also the toolbar's "more" button); on the root, the framework's |
| | Alt+Enter, or a double click | The item's edit form, in a window; on the root, the framework's |
| | Alt+Up, Alt+Down | Move the competency up or down among its siblings |
| | Ctrl+Z (Cmd+Z on a Mac) | Undo the last move or relation, while nothing else was written since; with the focus on the outline, the map, the list of a line's relations, the message about it or on nothing |
| | Delete | Ask whether to delete the competency: the window says what goes with it, or why it is kept |
| On a row of the outline | F2 | Rename the competency in place |
| | Ctrl+Enter (Cmd+Enter), Insert | Type a new sibling right below: a name and an ID number (the next one is offered when the siblings' numbers show a pattern); Enter saves and opens the next one, Escape stops |
| | Ctrl+Shift+Enter | Type a new first child |
| | Drag with the mouse | Move the competency, its children with it, to another place; **Move to…** reaches the same places by keyboard. Escape gives the drag up |

#### Acting on several competencies at once

![Three competencies picked: their boxes filled in the tree and on the map, the panel's list of the three, and the bar with Set appearance, Move under, Clear selection and Delete](docs/screenshots/hub-several.png)

A manager of the framework's competencies can pick several of them and act on them from a dock under the
panes; a reader has no boxes, no dock and no picking keys.

| Where | Key or gesture | What it does |
|---|---|---|
| On a competency of the outline or the map | Space, or the box at the start of its row (on its card's corner on the map) | Pick it, or release it; Enter still shows it in the panel |
| | Shift+Up, Shift+Down | Move and pick every competency between the last one picked and the new one |
| | Ctrl+A (Cmd+A) | Pick the competencies shown at its level under the same parent |
| | Ctrl+click (Cmd+click) | Pick it, or release it |
| | Shift+click | Pick every competency between the last one picked and it |
| On the map | Shift and drag, or drag with **Pick by area** on | Pick every card the rectangle touches; it releases none. The middle button and the wheel with Ctrl still move the map |
| Anywhere in the workspace | Escape | Turn **Pick by area** off, then release every pick, then give the page back when the workspace covers it |

Picking selects nothing: the competency the panel described stays the current one, with its tinted row
and its strong edge, while a picked one has a filled box and an edge of its own, which keep their size on
the map however far it is zoomed out. The boxes show under the pointer, with the focus and while anything
is picked, and always on a touch screen, but for a narrow page, where a finger picks by **Pick several** (below). **Pick by area** is among the map's tools where there is a mouse
or a pen; a finger always pans.

The picks fill the panel in place of the current competency: each with its ID number, its number of
children, whether a closed branch keeps it out of sight, a name that goes to it and a cross that releases
it. Selecting anything describes it, with **Back to the 3 selected** over its name. The structure check
and a lens's list keep their place, and the picks wait behind them; a hidden panel stays hidden until the
list button of the dock asks for it. A closed branch that holds picks has its box half filled.

Picks outlive a closed branch, a change of view, **Refresh** and an edit of the structure. Released by
Escape or **Clear selection**, they can be had back by **Undo** in the message; that set, or the one a
structure was left with, can also be picked again by **Select the 3 again** in the commands, for as long
as the page stays open. A competency's own menu, opened while others are picked, says that it acts on that
one alone.

The dock says how many are picked, lists them in the panel, and offers the three actions below. Where they
have no room on one line, **More** holds all but the first; on a narrow page **Actions** holds them all. What went wrong stays in the
message until it is closed, over what is told after it. While one of them is being
written the others wait. Every window names the competencies it acts on: the first five, and the rest at a
press, those a closed branch keeps out of sight first.

- **Set appearance…**: background colour, text colour, tag 1, tag 2 and the competency label, each
  left as it is unless a value or **Clear** is chosen. Under each field stands what the picked ones have now
  and, once something is chosen, how many lose a value to it: the change cannot be undone. The contrast
  panel of the forms measures each competency as it would be saved, says the lowest ratio, how many pass and
  which lack a colour, and suggests a shade that serves them all. The picks stay picked, for the next field.
  The same window opens for one competency from its menu, with its own values and a way to the full form,
  where the images are. The change goes through `local_dimensions_set_competencies_appearance` (at most 200 competencies a
  call, all of one framework): it requires `moodle/competency:competencymanage` in the framework's
  context, checks every value as the competency form does, writes all or nothing, and logs one
  "Competency custom fields updated" event per competency that changed.
- **Move under…**: the **Move to** dialogue for every picked competency whose parent is not picked too;
  the picks inside those go along. They land together, in the tree's order, at the end of the chosen parent,
  where those already there are skipped, or at a **Position**, also under the parent they share. Core moves a
  competency one place at a time, so a place that would take more than 500 steps is not offered. They move
  one by one, the message says how far it is, and the first one that cannot go stops the run and is named, with
  why: core refused it, or it would erase a rule that another manager set meanwhile. A move of several has no Undo.
- **Delete…**: asks core first, for each picked competency whose parent is not picked too, then one
  confirmation says how many can be deleted, what goes with them, and which core will refuse and why;
  only those core allows are deleted. That is checked again on the press, as for one: when it is something else by
  then, nothing is deleted and the confirmation asks again. Afterwards the focus is on the next competency of the same
  parent that stays.

A competency that another manager deleted meanwhile stops none of them: it leaves the tree and the picks,
the window says how many are gone, and the action goes on with the others; a deletion asks again first.

What was acted on is released when the action is done; what core refused, and what was picked meanwhile, stays picked.

**Move to…** in the menu or the palette opens a dialogue on the parent and the place the competency has. *Under* chooses the
parent, from a tree of the framework or by searching; it cannot offer the competency itself or one of its descendants.
*Position* chooses the place there: a list of places, each named by what stands before it, or, over a hundred siblings, a
number with that name under it. Before the move is confirmed it says which parent's rule core will erase, and that such a
move cannot be undone. **Change parent** moves the competency at once, to the end of its new parent's children, and opens the
same dialogue only when a rule would go.

**Dragging a row** of the outline with the mouse moves the competency as well, by any part of the row that is not a control. Over
the upper or the lower edge of a row a line shows the place between two rows, and over its middle the row is tinted: the
competency becomes its last child. On the structure's row it goes to the top level. Under the last child of a branch, moving
the pointer towards the start of the row climbs to the level above, one for each 16 px. Words beside the pointer say the
place ("In Teaching and learning, position 2 of 5"). Resting on a closed branch, or on "Load more", opens it, and near an edge the
outline scrolls after a moment, for a pointer that went towards the edge. A row cannot be dropped inside itself; a press let go
at once, or where the row already is, is a click. A row does not drag while competencies are picked or while another move is
out, and says so; held until that move ends, it does, and is dropped once the pointer has gone on, since the rows may have moved
under it. Escape gives it up while it waits as well. When the drop would erase a rule,
**Move to…** opens filled in and asks first. A finger or a pen scrolls the outline instead, and moves with **Move to…**.

A move reads the competency, both parents and the order again just before it writes, so what another manager did meanwhile
is found out and said instead of overwritten. While it is out the competency waits in its place, says how far it is when it
takes more than a second, and the browser asks before the page is left. A message over the foot of the tree then says where
it is, with **Undo**, for twenty seconds and as long as the pointer or the focus is on it; Ctrl+Z (Cmd+Z) and **Undo the last
move or relation** in the palette do the same until something else is written. A move that erased a rule cannot be undone.

A write the server never answers is given up after 90 seconds and told as what it is: not known to have been done. That goes for
a move, a new competency, a rename, a deletion (of one or of several, where the run ends) and an appearance. What it may have
changed is read again, and the message says so when that could not be read either.

Adding a competency under a parent that has a rule asks first, because core erases that rule too. The
outline's **Display options** (identifiers, taxonomy, the rule's icon) are kept with the hub's other choices.

The read-only `local_dimensions_get_framework_insights` service answers, for one framework, how each
competency is used (courses, activities, learning plan templates, learning plans), what its rule
asks and whether a learner could ever meet it, its relations (each pair of the framework once, and per
competency a count and the competencies above it), and what "Check
structure" finds: a rule that can never fire, a rule over a single child or with no children, an
empty description or ID number, a competency nothing uses, custom colours under a 4.5:1 contrast. The
findings come in the order of the tree, each with its first-level competency, whose names come with them.
Usage counts are exact only for a viewer who may list every use at the site and whom no role refuses
any of the capabilities core's lists ask in any context (the administrator excepted); a manager of the
framework's competencies learns which kinds of use apply, and any other reader nothing about usage.

The workspace is the tab, not a page of its own: it is reached from Site administration and from a course category's menu alike,
locked to that category with its subcategories, and keeps the category rules of
`local_unlistedcourses`. The chosen view is remembered in `local_dimensions_central_display`, and
the address carries it: `central.php?tab=structure&frameworkid=N&view=map` opens the map
(`view=outline`, `view=both` the others), and `&competencyid=M` selects and reveals
that competency when it belongs to the framework shown (anything else is ignored). The address always names the
framework shown with its context (`contexttype`, `categoryid`), so a copied link opens the same framework for somebody
who was last in another. Selecting a
competency keeps it in the address too, without adding a history entry. The map moves the view without animation for a viewer who asks the system
for reduced motion, and leaves its edges out of what a screen reader reads. The former address of
the map, `local/dimensions/hubv2.php`, redirects to the map view for whoever the hub's Site
administration entry admits.

The workspace is a React component built into one file, `js/esm/build/bundle.js` (the Learning plans
tab has its own, `js/esm/build/plans/bundle.js`, a quarter of its size), which inlines
**React Flow** (`@xyflow/react` 13.1.0, MIT), vendored under `js/esm/vendor/xyflow` and declared in
`thirdpartylibs.xml`; its README says how it was built. Nothing needs to be installed on the site.

### Importing a structure

**Import from CSV** is at the foot of the structures' list, and where there is no structure yet, and **Export to CSV** in the menu
of the structure shown. An import with *Update the existing structure*
writes the file over the structure of the same ID number: a description or a completion rule the file
leaves empty is emptied, a hidden structure stays hidden, competencies keep the scale they have, and no competency is removed. A
file with a competency whose parent it does not have, with a row without an ID number or a short name, with an ID
number two rows have, or with a description format Moodle does not have, a new structure whose ID
number the site already uses, and a scale the site does not have and you may not create, are refused before anything is written, and
said on the file. A long list of rows is cut at twenty, with how many more there are.

A large file takes a while: 3,000 competencies took between 24 and 51 seconds on a developer's machine. The window says so after eight
seconds and can be closed, after a question, and the rest of the hub used meanwhile. While an existing structure is updated, what you
open or change on the site waits for the import instead: a change made to the structure halfway would put old values back. A change made
by somebody else is not held, so agree on the moment with whoever manages the same structure.

"Importing…" stands at the foot of the structures' list until it ends, and how it ended is told in the page, once no window is open; it
takes nobody to the structure then. The message has **Show it** when the structure on the screen was updated, and names the context when
the page is on another one. Where there was no structure, the page says that it ended, with **Show it**. One import runs at a time in the
whole site; another one waits ten seconds and is refused. When the course category is deleted while the import runs, nothing is
imported.

### Competencies and their rules

Core erases a parent's completion rule when a child is added under it or moves in or out: adding and moving ask first when there
is a rule to lose, and the competency form names the rules the chosen parent erases. A competency is never moved inside itself,
which core would accept, breaking its branch up.

![The rule of a domain: the rule Points required are met, what happens when it is met, the points needed, and for each child a point value and a Required box](docs/screenshots/hub-rule-editor.png)

**Set the rule…**, in the menu of a competency that has children, opens core's completion rule in a window: the rule, *All children are
complete* or *Points required are met*; what happens when it is met; and for points how many are needed, what each child gives and
whether it is required. What the children give stands beside the buttons, next to what is needed. A mistake is said on its field, which
takes the focus, and nothing is stored before *Save changes*. Closing over something typed asks first.

- **Core completes a competency by giving it the scale's default value**, and only to somebody who has no rating in it yet. Where that
  value is not proficient, the competency does not count as completed: the window and the panel say so.
- Saving a rule completes nobody. Core looks at it when a child is completed, from then on.
- **Two people at once**: the rule and the children are read again as it is saved. When a colleague changed either meanwhile, nothing is
  stored: the window keeps what you changed, shows in the other fields what is saved now, and names the children that came, marked as
  *New*, those that went, and what the next press would replace. When what you asked for is saved already, there is nothing more to do.
- After it is saved, **Undo** puts back the rule there was, points included, as long as nobody changed it since, nor the children the
  points were given to.

### Course and activity links

![The courses and activities of a competency: two linked courses, each with what completing it gives; one is open and shows its two linked activities, each with its own outcome](docs/screenshots/hub-links.png)

**Link courses and activities…**, in a competency's menu, links it to courses and, inside each course, to activities, without leaving the
hub. The window has two tabs, and each change in it is saved at once:

- **Linked** lists the courses, by name, with what completing each gives: nothing, evidence attached, sent for review, or the competency
  completed. The search finds them by name, short name or ID number. A course's name opens it: its linked activities, each with its own
  outcome, and **Link an activity**, which searches the others of that course.
- **Link courses** lists what else can be linked, found the same way. **Link** links a course at once, with its outcome in place of the
  button, so that several can be linked one after another; **See it in the list** leads to it in the first tab, where its activities are.
- **An outcome only happens when something completes the course or the activity.** Where completion is not set the row says so, with a link
  to set it for whoever may.
- Removing a link asks first. Removing a course removes the links of its activities to this competency too, and nothing brings them back;
  the course and its activities stay as they are.
- The lists have the courses you manage and may enter, and the activities you can see. When there may be more, the window says so, and
  without a course to manage it says that you have no access, not that there are none.
- In a hidden structure no more courses can be linked, since core refuses it; what is linked already can still be changed.
- **Two people at once**: a link that a colleague removed meanwhile is said to be gone as you change it, or as you link an activity of
  its course, and **Refresh** reads the list in sight again. What the server never answered stays marked, with **Try again**, until what is
  saved was read.
- Escape closes **Link an activity**, then empties the search, then closes the window, wherever the focus is.

### Learning plan templates

![The Learning plans tab of a category: the template list on the left, and the Induction pathway 2026 template in its own colours with counters of competencies, plans and cohorts, display toggles, chips for display format, competency label, due date and tags, and its competencies listed with their framework](docs/screenshots/hub-plans.png)

Templates are managed master-detail: the list (search, *New template*, a filter by competency) and
the selected template drawn in its own colours, with its counters, display mode, competency
label, due date, tags and competencies. Templates are created and edited in modals, duplicated in
full (custom fields, embedded files and images included; the ID number stays with the original), and given competencies through a picker
with a framework browser. They also travel between sites as **CSV** (competency links and the
plugin's own custom fields included); the import shows a **dry-run preview**, with every row's
projected outcome, its field differences and its effect on existing learner plans, before anything
is written, then applies only what you tick.

### Participants, cohorts and cohort roles

![Manage participants, Cohorts tab: the cohort Early-career teachers 2026 attached to the template, with 9 members and 9 plans, and Sync and Remove cohort buttons](docs/screenshots/hub-participants-cohorts.png)

**Manage participants** attaches cohorts to a template; plans for their members are generated in
the background. A *Users* tab adds individual learners.

![Manage participants, Assign roles tab: the mentors Riley Carter and Nadia Rahman assigned the Mentor role over the cohort Early-career teachers 2026, each synced for 9 of 9 members](docs/screenshots/hub-participants-roles.png)

*Assign roles* gives a user a role over every member of a cohort through core's cohort roles
(`tool_cohortroles`, the records its *Assign user roles to cohort* page lists), so mentors and heads
of department can review the plans of the people they look after. The status column shows how far the background sync has gone.

![Manage participants, Enrolment methods tab: the plan cohort, Cohort sync or Self enrolment, the role to assign, and the plan's competencies listed with the number of linked courses each](docs/screenshots/hub-participants-enrol.png)

*Enrolment methods* applies or removes **cohort sync** or **cohort-restricted self enrolment**
across all the courses linked to the plan's competencies, as background tasks with a live status
per course. Only courses the person can enter and configure are offered. A self enrolment is created
enabled and open to the cohort alone; on a site that requires enrolment keys it gets a generated key,
which the tab mentions and never shows: it is in the method's settings in the course.

The hub also logs the administrative decisions core never does (cohort attach and detach, a template's
competencies and their order, links, duplication, bulk enrolment actions) as regular Moodle events in the standard log.

### Custom fields: colours, images, tags and display modes

![Editing a template, Look section: background and text colours with an accessibility contrast panel reading 8.24:1 and passing WCAG AA and AAA, the Focus area, Career stage and Competency label selects, and the background image](docs/screenshots/hub-template-fields.png)

Competencies and templates gain auto-provisioned custom fields:

- **Look**: background and text colours, with a live WCAG 2.2 contrast check; card and hero
  background images (built-in file areas by default, or the external `customfield_picture`
  plugin); two classification tags (here *Focus area* and *Career stage*) and the label a plan
  gives its competencies ("Stages", "Levels"...).
- **Feel**: the per-template **display mode** (*Full plan overview* or *Competency tracker*), the
  accordion subline source, an identifier, and per-plan and per-competency overrides of the
  enrolment filter, the locked-card mode, the single-course redirect and the availability date.
- **Custom SCSS** per template or competency, when enabled: validated and compiled server-side,
  then cached.

Two admin pages host core's custom-field definition screens for the competency and template areas.


Learner views
-------------

### Full plan overview

![The Full plan overview of Induction pathway 2026: the plan's hero in its colours with the due date, the filter line, and the competency Builds working relationships opened on Related content, showing two course cards with progress and an activity that completes the competency](docs/screenshots/plan-overview.png)

All the competencies of a plan, each with its rating, opening on demand into tabs:

- **Related content**: the linked courses as cards with live progress, and the activities linked
  to the competency, drawn with core's activity icons and the outcome each one carries. A
  restricted activity is shown locked and leads to the course page; a hidden one is not shown.
- **Description**: the description, taxonomy card, hierarchy path and related competencies.
- **Progress**: the rating and its scale, and the evidence that led there.
- **Rules**: where the competency has a completion rule, the rule in plain words (All or Points,
  outcome, earned progress, required children, proficiency status).

![The Progress tab of a favourite competency: the rating Secure marked Proficient, a link to the scale, and one evidence record from an activity completion](docs/screenshots/plan-progress.png)

The plan can also be drawn as cards; a card opens its competency in a dialog with a pager across
the plan and a full-screen button.

![The plan drawn as cards, with one competency open in a dialog: 5 of 8, with previous and next buttons, its tabs and its two course cards](docs/screenshots/plan-grid-modal.png)

The hero folds: a handle on its bottom edge collapses it to a slim row, and that choice is stored
per plan and per competency and applied before the page paints. A draggable **Return to plan**
button brings learners back from a course to the plan they came from.

Under the hero, one quiet row acts on the plan itself:

- While the plan is a draft, waiting for review or in review, its status is named there.
- **Request review** and **Cancel review request** appear exactly when Moodle's own plan page would
  offer them to the viewer (an individual plan, not one based on a template; a viewer allowed to request
  a review; a draft, or a plan waiting for review). They call Moodle's own web services; the plugin adds
  none. They need JavaScript, as on Moodle's page.
- A link to Moodle's plan page (`admin/tool/lp/plan.php`, with `noredirect=1` for a theme that sends
  plan owners here from that page): **Manage plan** for a viewer who may manage the plan, otherwise
  **Plan page in Moodle**.

The address `view-plan.php?id=<plan>&competencyid=<competency>` opens that competency on arrival, as
a press would: its row in the list, its dialog in the card layout, after showing it through the filter
line when the current scope hides it. The row is shown for this view only: the line's controls are set
to show it, nothing is saved, and the reader's stored view is unchanged. Only a competency of this plan, for a viewer who may open its
detail; any other value shows the plain overview.

#### Journey

A third layout beside the list and the cards: what happened in the plan, newest first, by month. Each
record shows its day, the competency it belongs to (pressing the name opens that competency's detail, as
a card does), the rating it brought, Moodle's own words for what happened, who did it, the note, and a link
to its address when it has an http or https one. Every record of the plan's competencies is there, the
ones from before the plan began included, as on Moodle's plan page; a completed plan stops at its
completion, as Moodle's own list does. Records that other plugins write as plain logs (the evidence hub's
validity log, for example) are not listed one by one: each month says how many there were. The plan's
start is the last marker, and older records come with *Load more*.

- Offered only to a viewer who may open the competencies' detail (the owner, or whoever Moodle lets read
  the owner's competencies), and only with JavaScript; without it the overview stays the list.
- The layout is remembered with the others (the `local_dimensions_learner_view` preference).
- The scope, the favourites star, the chip filters and the search apply as in the list: a record of a
  competency the list would hide is hidden. The sort menu is not offered there; the order is the date.
- It reads through the read web service `local_dimensions_get_plan_journey` (one page of records at a
  time), which checks again that the viewer may read the plan and the owner's competencies. It reads
  Moodle's competency evidence (`competency_evidence`, `competency_usercomp`) and stores nothing.

### The filter line

Both learner views share one line, in this order: the scope (*To do* and *All*, with counts), a
search, a favourites star, **Filters**, **Organise** (the sort) and the layout.

![The plan's filter line with the Filters panel open: Focus area and Type chips, each with a count, and a Show 6 button](docs/screenshots/filter-panel.png)

**Filters** opens a panel of the plan's tag fields, a count on every chip and *Show N* at its foot.
Each active filter becomes a chip under the line, with *Clear all* from two chips up, and the
button carries a count badge.

![Two active filters, Wellbeing and Elective, as chips under the line with Clear all, the Filters button showing 2, and the four matching competencies](docs/screenshots/filter-chips.png)

The line measures its own width and folds in four steps: Filters loses its word, the search becomes
an icon, then the line splits in two with the scope on the second line and the layout inside
Organise. From the third step the search grows over the line, with an eraser, a close button and
Escape; its suggestions offer the filters first (with the number each would leave, matched without
accents or case) and then the matching competencies, and `/` opens it. At the fourth step the
Filters panel is a bottom sheet.

<p>
<img src="docs/screenshots/phone-search.png" alt="On a phone: the search grown over the line with the letter w typed, suggesting the Wellbeing filter with its count, then three matching competencies" width="300">
&nbsp;&nbsp;
<img src="docs/screenshots/phone-sheet.png" alt="On a phone: the line on two rows, search, Filters and Organise above and the scope below, with the Filters panel open as a bottom sheet" width="300">
</p>

Each view remembers its own scope, sort and layout per user; the search text is never remembered.
With `enablefavourites` on (the default) learners star competencies and narrow the plan to them;
the star appears only on the learner's own plan, never to staff reviewing someone else's.

### Competency tracker

![The Competency tracker of Gives actionable feedback: the competency's hero, the filter line, an open course card listing its sections with progress, and a locked course card offering Open for enrolment and an Enrol button](docs/screenshots/tracker.png)

The courses of one competency as cards: real-time section progress (recursive subsections
included), a **Continue** shortcut to the first started but unfinished section, and a completion
seal on a finished course. A course that amounts to a single activity or section links straight to
it, and an optional redirect skips the grid when the learner has a single active enrolment.

The cards describe the plan's owner, not the viewer. A viewer of someone else's plan who holds
`moodle/competency:usercompetencyview` over the learner (a reviewer, mentor or parent role) sees the
plan owner's course progress and section names on the tracker, also in courses the viewer cannot open
themselves.

![A locked course card in Learn more mode: blurred sections, a Learn more button and the date the course opens](docs/screenshots/tracker-locked.png)

A course the learner cannot open yet keeps its frame (dashed border, blurred sections) and names
the learner's situation in one state: a way in where the course has one (self enrolment, or an
application where `enrol_apply` is installed), an application already lodged, an enrolment that
starts later, or the date the course opens. With *Use the enrolment rules of Unlisted courses* on,
where `local_unlistedcourses` is installed, the cards also show its states (waiting list, suspended
or ended enrolment, prerequisite course) with its rules; this plugin keeps no copy of them.
A course that plugin leaves out of the site's lists is still shown when a competency of the plan is
linked to it: *unlisted* is a rule for lists, not a permission, and the link was made on purpose. Entering
the course stays the enrolment's decision.

<p>
<img src="docs/screenshots/phone-tracker.png" alt="The Competency tracker on a phone: the scope, the search folded into an icon and Filters on one line, a course card with its sections and Continue, and the Return to plan button" width="300">
</p>

### For developers: competency status badges

Another plugin can add small status pills beside a competency on the Full plan overview (in each
accordion header) and on the Competency tracker (after the competency title) by listening to
`\local_dimensions\hook\competency_status_badges`. Neither plugin needs the other: the hook is the
whole contract, and nothing is drawn when no plugin listens.

- The hook is dispatched once per page. `get_userid()` is the **owner**, the learner whose
  competencies are shown (the plan's owner, the tracker's user), never the viewer; the listener
  decides what the current user may see. `get_competencyids()` lists the ids on the page.
- `add_badge(int $competencyid, string $label, string $tone)`: the label is **plain text** in the
  viewer's language (the template escapes it); the tone is one of the class constants
  `TONE_SUCCESS`, `TONE_WARNING`, `TONE_DANGER`, `TONE_INFO` or `TONE_NEUTRAL`, the family's five
  tone tokens. Any other tone throws a `coding_exception`, because it becomes a CSS class.
- An id that is not on the page, and an empty label, are ignored without an exception, so a listener
  answering from a cached list cannot break the page.
- There is no link and no HTML on purpose: the plan overview's header is a button, where a link is
  invalid, and a plain label keeps a listener from injecting markup into a page it does not own. The
  component that added a badge is not recorded.

```php
$callbacks = [
    [
        'hook' => \local_dimensions\hook\competency_status_badges::class,
        'callback' => [\my_plugin\hook_callbacks::class, 'competency_status_badges'],
    ],
];
```

### For developers: sections in the Competency hub's panel

Another plugin can add sections of its own under the panel of the Competency hub's workspace, for the
competency selected there, by listening to `\local_dimensions\hook\competency_panel_sections`
(`local_evidencehub` adds a competency's validity policy this way). Neither plugin needs the other: when
no plugin listens, the page says so and the panel never asks.

- The hook is dispatched by the read web service `local_dimensions_get_competency_panel_sections`, once
  per selection and after every change made in the workspace, only after the service has checked that
  the viewer is logged in, not a guest, and may read the competency in its framework's context (as
  core's `read_competency()` requires). It carries `get_competencyid()`, `get_frameworkid()`,
  `get_context()` (the framework's, system or a course category) and `can_manage()` (whether the viewer
  manages competencies there). A listener still decides by its own capabilities what the viewer may see.
- `add_section(string $component, string $key, string $title, array $rows, string $note = '',
  moodle_url|string|null $link = null, string $linklabel = '')`: `$component` is the listener's own
  frankenstyle name, which prefixes the key (`local_evidencehub-policy`); `$key` is lower case letters,
  digits and underscores, at most 30, once per component. Each row is `['label' => ..., 'value' => ...,
  'tone' => ...]`, the tone one of the five of `competency_status_badges` or none.
- Everything is plain text: entities are decoded and tags stripped until nothing changes, so a value
  run through `format_string()` arrives the same whatever `formatstringstriptags` says. At most 6
  sections a call, 12 rows a section; a title or label is cut at 100 characters, a value at 255, a note
  at 500, a link label at 100.
- The link is a page of this site only: a `moodle_url` or address under `$CFG->wwwroot`, or a
  root-relative path. An external, `javascript:` or protocol-relative address is dropped, not repaired,
  and a link without a label is dropped. It opens in the same tab.
- There is no HTML on purpose: the panel belongs to this plugin, and plain text drawn as text keeps a
  listener from injecting markup into a page it does not own. Zero-width and bidirectional control
  characters are removed, and a text with nothing visible left is empty.
- Nothing passed to `add_section()` throws, so one listener cannot blank the others' sections: a section
  whose component is not one or whose key is malformed is dropped, a second section under a taken
  `<component>-<key>` is dropped (the first wins), and an unknown tone is dropped from its row, each with
  a developer `debugging()` message. The component is a claim the hook cannot bind to the listener. A
  listener that throws by itself fails the read, and the panel shows its quiet line instead of the sections.
- With no listener the service sends no statement beyond its checks. A failed read leaves the rest of
  the panel as it is and says "Some details could not be loaded." in one muted line.

```php
// db/hooks.php
$callbacks = [
    [
        'hook' => \local_dimensions\hook\competency_panel_sections::class,
        'callback' => [\my_plugin\hook_callbacks::class, 'competency_panel_sections'],
    ],
];

// classes/hook_callbacks.php
public static function competency_panel_sections(\local_dimensions\hook\competency_panel_sections $hook): void {
    if (!has_capability('my/plugin:view', $hook->get_context())) {
        return;
    }
    $hook->add_section(
        'my_plugin',
        'summary',
        get_string('summary', 'my_plugin'),
        [['label' => get_string('state', 'my_plugin'), 'value' => get_string('ready', 'my_plugin'), 'tone' => 'success']],
        '',
        new \moodle_url('/my/plugin/view.php', ['competencyid' => $hook->get_competencyid()]),
        get_string('open', 'my_plugin')
    );
}
```

### Dark mode and the family theme

![The plan overview in Moodle's dark mode, the plan's own colours kept on the hero and the course cards](docs/screenshots/plan-dark.png)

Every colour comes from the theme's tokens, so the views follow Moodle's dark mode, and a plan's
own colours stay where an administrator put them.

![The same plan as cards under theme_dimensions, with the theme's navigation bar](docs/screenshots/plan-theme-dimensions.png)

Under `theme_dimensions`, the family's theme, the plugin reads the theme's family tokens first;
without it nothing changes.


Reports
-------

Seven report sources for Moodle's report builder put competency data into custom reports,
schedules and downloads without SQL (*Site administration > Reports > Report builder > Custom
reports*). Each source is offered only while competencies are enabled.

| Report source | One row per | What it adds |
|---|---|---|
| Competencies with custom fields | competency and user | framework, competency, the user's competency (status, proficiency, rating), the Dimensions fields, and the competency's hierarchy and links |
| Course and activity competencies | competency linked to a course (one per linked activity when activities are shown) | the course rule and the push of ratings to plans; the activities of that course linked to the same competency, with their rule and rating override |
| Competency ratings in courses | rating a user received in a course | rating, proficiency, the user and their cohorts, the course and its category |
| Learning plans | plan | status, dates, owner and reviewer, the template with its Dimensions fields and cohorts, and per plan the number of competencies, proficient competencies and progress |
| Learning plan competencies | competency of a plan | whether it comes from the template; proficiency and rating in the plan, read from the archive once the plan is complete |
| Competency evidence | evidence | action, description, rating, note, author, and the course or activity it came from |
| Evidence of prior learning | evidence and linked competency | files, the competency and the learner's competency |

- **Ratings** are named from the competency's scale (its own or its framework's). Each scale is
  read once per request, so a large report costs no query per row.
- **"Proficient"** reads a competency nobody has rated as "No" in *Learning plan competencies* and
  *Competency ratings in courses*, as the count of *Learning plans* does.
- **Due date filters** leave out plans and templates without a due date; "Is empty" finds them.
- **Dimensions custom fields** appear as columns, filters and conditions: tags, type, the template
  identifier and every field an administrator adds. The fields that only style or steer the
  learner pages (colours, images, custom SCSS, display settings) are left out.
- **"Competency: hierarchy and links"** gives the parent, the path of ancestors, the rating scale,
  and the number of linked courses and related competencies, in every source that shows the
  competency.


Requirements
------------

One branch per Moodle version, each declaring `$plugin->supported` for exactly that version:

| Branch | Moodle | Latest release |
|---|---|---|
| `MOODLE_405_STABLE` | 4.5 LTS | v4.5-r1 |
| `MOODLE_501_STABLE` | 5.1 | v5.1-r1 |
| `MOODLE_502_STABLE` | 5.2 | v5.2-r1 |
| `main` (= `MOODLE_503_STABLE`) | 5.3 | v5.3-r1 |

The 4.5, 5.1 and 5.2 branches carry the same features; the 5.3 line (`main`) takes new work first
and uses PHP 8.3 syntax. This README and its pictures describe `main` on Moodle 5.3. Moodle 5.0 has
no branch.

- Core competencies enabled (`core_competency`).
- No required plugin: `version.php` declares no dependency.
- Bundled, not installed: React Flow (`@xyflow/react` 13.1.0, MIT) for the canvas of the
  Competencies tab's map view, vendored under `js/esm/vendor/xyflow`.
- Optional, each reached only through a runtime guard, so the plugin installs and behaves the same
  without them:
  - `enrol_apply`: a locked course card recognises an application as a way in and shows one
    awaiting a decision as its own state.
  - `local_unlistedcourses` (Moodle 5.2 and later): the setting *Use the enrolment rules of
    Unlisted courses*, off by default.
  - `customfield_picture`: an alternative image handler for the card and background images.


Installation
------------

Install the plugin like any other plugin to folder `/local/dimensions`, from the branch for your
Moodle version. See [Installing plugins](https://docs.moodle.org/en/Installing_plugins).

**Switching a site from a date-numbered release** (any of them, no intermediate release needed):

1. Replace the plugin's files with the branch for the site's Moodle.
2. `php admin/cli/cfg.php --component=local_dimensions --name=version --set=2026100499`
   (the same for `block_dimensions` when it is installed, with its own branch).
3. `php admin/cli/upgrade.php`.

Step 2 comes after step 1; without it Moodle refuses the new files as a downgrade. The former
upgrade steps are applied as idempotent repairs on every upgrade.


Settings
--------

**Site administration > Competencies > Competency Dimensions > Competency Dimensions settings**, shown only while
competencies are enabled. Every setting is stored as `local_dimensions/<name>`.

General:

- `enablereturnbutton` (on): the draggable *Return to plan* button on course pages.
- `returnbuttoncolor` (`#0f6cbf`): its colour.
- `imagehandler` (*built-in*): where the card and background images are stored; *customfield_picture*
  is offered only when that plugin is installed.
- `enablecustomscss` (off): the *Custom SCSS* fields of templates and competencies.

Competency tracker:

- `percentagedisplaymode` (*on hover*): a course card's progress percentage, always, on hover or
  never.
- `lockedcardmode` (*Locked content*): a locked card shows its enrolment state, or a *Learn more*
  button to the course page.
- `learnmorebuttoncolor` (`#0f6cbf`): the colour of that button.
- `showlockeddate` (on): the date a locked course opens.
- `animatelockedborder` (off): an animated dashed border on locked cards.
- `cardicon` (none): the icon of a locked card, picked from Font Awesome.
- `useunlistedcourses` (off): *Use the enrolment rules of Unlisted courses*, offered only where
  `local_unlistedcourses` is installed.
- `enrollmentfilter` (*all*): which linked courses the tracker shows: all, enrolled, active
  enrolments, or enrolled plus those the learner may join.
- `singlecourseredirect` (off): skip the grid when one accessible course remains.

Full plan overview:

- `enablefavourites` (on): learners star competencies and filter on them.
- `showdescription` (on), `showtaxonomycard` (off), `showpath` (off), `showrelated` (off),
  `showrelatedlink` (off), `showscaledescription` (on), `showevidence` (on): what a competency's
  tabs show.
- `enableevidencesubmitbutton` (off): a *Submit evidence* button in the evidence tab.

Filter lines:

- `viewplan_filter_fields` (the two tag fields): the competency custom fields the plan's
  *Filters* panel offers, as a comma-separated list of shortnames.
- `viewcompetency_filter_fields_course` (empty): the course custom fields the tracker offers.

Templates and competencies can override the enrolment filter, the locked-card mode, the
single-course redirect and the availability date in their own custom fields. The same admin
category holds the Competency hub and the two custom-field definition pages (*competency* and
*learning plan template* areas).


Accent-insensitive search
-------------------------

Competency, plan and course searches in the Competency hub are accent-insensitive ("lingua" also
matches "língua"). On MySQL/MariaDB this works out of the box via the database collation. On
**PostgreSQL** it uses the `unaccent` extension, and **the plugin never creates it by itself**: not
at install, not on upgrade, not from a search. Until it exists, searches work but are
accent-sensitive.

An administrator creates it in one of two ways:

- With the **Create the unaccent extension** button in the plugin settings (*Site administration >
  Competencies > Competency Dimensions > Competency Dimensions settings*, section *Accent-insensitive
  search*). It runs `CREATE EXTENSION IF NOT EXISTS unaccent` with the database account Moodle uses,
  so that account must be allowed to create it. On supported PostgreSQL (13+) `unaccent` is a
  *trusted* extension the database owner may create without superuser rights.
- Or with this SQL, run once as a database superuser:

        CREATE EXTENSION unaccent;

*Site administration > Reports > System status* reports the state: OK when installed, a warning when
missing, and not applicable on other databases.


Capabilities
------------

- `local/dimensions:view`: see the learner views. Default: manager, teacher, authenticated user.
- `local/dimensions:editcustomscss`: edit the custom SCSS fields (risk: XSS, configuration). No role
  holds it by default.

The hub itself asks for core's own capabilities: `moodle/competency:competencymanage` and
`moodle/competency:templatemanage`, at the site or in the category.


Under the hood
--------------

- **No own tables**: everything lives in core competency tables, `customfield_data`, file areas,
  user preferences and MUC caches.
- **Performance**: metadata and progress caches with event-driven invalidation; lazy AJAX loading
  throughout; the read web services declare `readonlysession`, so on a site that enables read-only
  sessions they no longer wait for one another.
- **Background work**: plan generation from cohorts, cohort-role sync and bulk enrolment methods
  are queued as ad-hoc tasks with deduplication and Lock API serialisation, processed by Moodle's
  standard cron.
- **Frontend**: AMD modules, zero YUI, Mustache server-side rendering, namespaced CSS.


Accessibility
-------------

- Semantic HTML structure, ARIA labels and roles for screen readers (including `aria-labelledby`
  on tab panels).
- Full keyboard navigation for tabs following the WAI-ARIA Tabs pattern (arrow keys, Home/End,
  roving `tabindex`); the filter line's scope is a radio group with arrow keys.
- SVG progress circles with `aria-label` for completion percentages; screen reader labels for
  proficiency status icons.
- Status icons take their colours from the theme and follow dark mode and Windows high-contrast
  mode; the colour fields check WCAG contrast as they are edited.


Theme support
-------------

This plugin is developed and tested on Moodle core's Boost theme and should work with Boost child
themes. Boost Union and its children get a stylesheet of their own, which keeps the learner views'
hero against the navigation bar when a smart menu exists. Under `theme_dimensions` the plugin reads
the family tokens first. We can't support any other theme.

### Boost Union's course overview settings

When the site's theme is Boost Union, or a child theme of it such as Dimensions, three of Boost
Union's course overview settings decide the course cards of the Full plan overview's *Related
content* tab as well as Boost Union's own. They apply only under Boost Union or a child theme, and
only while Boost Union is installed; the plugin adds no setting of its own for them, and under any
other theme it keeps its own rule (progress shown, cover shown, the theme's primary colour for a
course with no image). An administrator finds them under *Site administration › Appearance ›
Boost Union › Look*, tab *Dashboard / My courses*.

- **Show course progress** (`courseoverviewshowcourseprogress`). *No* removes the progress row and
  its percentage from every card, and the progress ring of a card whose course has one section. A
  completed course keeps its green *Completed* seal and the green base of its cover.
- **Course image source** (`courseoverviewimagesource`). Decides the picture of a course that has
  no course image of its own, which the plugin asks the theme for in the same request that loads
  the cards. With *Course image with pattern fallback* (the default) that is the theme's generated
  pattern (with Dimensions, the course category's cover); with *Course image with fallback image*
  and a fallback image uploaded, every such course shows that image.
- **Show course images** (`courseoverviewshowcourseimages`). With *Card* unchecked the cards are
  drawn without their cover, over a thin top edge in the theme's primary colour, green once the
  course is completed. *List* and *Summary* change nothing here: the plan has no list or summary
  view of its courses.


Data stored
-----------

The plugin has no database tables of its own (no `db/install.xml`). It keeps:

- **Five user preferences**: `local_dimensions_central_nav` and `local_dimensions_central_display`
  (the Competency hub's last tab, context, selection, display toggles, the Competencies tab's
  view, lens, how its map is arranged, the widths of its panes and whether its panel is hidden and, for whoever used the classic
  view, that they are still to be told it is gone),
  `local_dimensions_learner_view` (each learner view's scope, sort and layout),
  `local_dimensions_learner_fav` (the favourite competencies, per plan) and
  `local_dimensions_learner_hero` (which headers are folded). They are kept until the user changes
  them, the user is deleted, or the plugin is uninstalled.
- **Custom fields of competencies and plan templates** in core's `customfield_category`,
  `customfield_field` and `customfield_data` tables, under the component `local_dimensions`
  (areas `competency` and `lp`), and their images and embedded files in the file areas
  `competency_bgimage`, `competency_cardimage`, `template_bgimage` and `template_cardimage`. These
  describe a competency or a template, never a person. They are removed with their competency or
  template, and every one on uninstall.
- **Caches** (MUC): metadata of templates and competencies, the courses of each template, compiled
  custom SCSS, course custom field values and the icon map; `plan_trail`, which holds a
  plan's competencies with the owner's proficiency for five minutes and is cleared when a rating
  changes; and `returncontext`, a session cache of the plan a learner came from, which expires
  after four hours.
- **Browser storage**, in the user's own browser only and never sent to the site: the width of
  the resizable panes of the Learning plans tab in `localStorage`
  (`local_dimensions_plans_master_width`), and the position of the *Return to plan*
  button in `sessionStorage` (`local_dimensions_fab_pos`), which the browser drops when the tab closes.
- **Events** in the standard log for the hub's administrative decisions (cohort attach and detach, a
  template's competencies and their order, links, duplication, cohort roles, bulk enrolment methods, custom field changes). The log store
  keeps and exports them.

What the hub creates through core's APIs belongs to the core component that stores it, whose
own provider covers it: learning plans (`core_competency`), cohort role assignments
(`tool_cohortroles`), enrolment instances and their enrolments (each enrolment plugin) and evidence.
The plugin writes no core row stamped with its own component other than the custom fields above.

**Privacy API.** The provider (`core_privacy\local\request\user_preference_provider`) declares
the five preferences. A data request exports those the user has set. A deletion of the user, or of
their user context, removes every preference row of the user through core_user's provider, which
deletes them all. Uninstalling the plugin deletes its preferences of every user.


Scheduled tasks
---------------

This plugin adds no scheduled (cron-registered) tasks. It queues **ad-hoc background tasks** on
demand (plan generation from template cohorts, cohort-role synchronisation and bulk enrolment
methods), which Moodle's standard cron processes.


Demo data
---------

The pictures above come from a demo site built by the scripts in
[`docs/screenshots/tools/`](docs/screenshots/tools/README.md): eighteen frameworks, twenty-one plan
templates with generated imagery, cohorts, cohort roles, course and activity links, ratings and
evidence, and a learner who holds plans in every status. Development sites only.


Companion plugin
----------------

**Dimensions Block** (`block_dimensions`) shows the learner's plans and competencies as cards on the
Dashboard or on a page of its own, styled with the custom fields managed here.

Repository: https://github.com/uaiblaine/moodle-block_dimensions


Plugin repositories
-------------------

This plugin is not yet published in the Moodle plugins repository.

The latest development version can be found on GitHub:
https://github.com/uaiblaine/moodle-local_dimensions


Bug and problem reports / Support requests
------------------------------------------

This plugin is carefully developed and thoroughly tested, but bugs and problems can always appear.

Please report bugs and problems on GitHub:
https://github.com/uaiblaine/moodle-local_dimensions/issues

We will do our best to solve your problems, but please note that due to limited resources we can't
always provide per-case support.


Feature proposals
-----------------

Please issue feature proposals on GitHub:
https://github.com/uaiblaine/moodle-local_dimensions/issues

Please create pull requests on GitHub:
https://github.com/uaiblaine/moodle-local_dimensions/pulls


Translations
------------

The English strings and the Brazilian Portuguese translation (`lang/pt_br`) are maintained in
this repository and ship in its downloads and release zips. The package in the Moodle plugins
directory carries English only, as the directory requires; sites that install from there get the
translation through [AMOS](https://lang.moodle.org/). Translations into other languages are made
in AMOS too.


Right-to-left support
---------------------

This plugin has not been tested with Moodle's support for right-to-left (RTL) languages.
If you want to use this plugin with an RTL language, and it doesn't work as-is, you are free to
send us a pull request on GitHub with modifications.


Contributors
------------

- Anderson Blaine
- William Mano


License
-------

This plugin is licensed under the [GNU GPL v3 or later](http://www.gnu.org/copyleft/gpl.html)
(`LICENSE`, and `COPYING.txt` for Moodle's tooling).


Copyright
---------

The copyright of this plugin is held by\
Anderson Blaine

Individual copyrights of individual developers are tracked in PHPDoc comments and Git commits.
