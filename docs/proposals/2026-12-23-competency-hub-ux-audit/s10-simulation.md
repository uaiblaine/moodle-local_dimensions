# S10 of the Competency hub: Simulate a rule

The design of the stage as it was built (`2026100587`), with every decision taken on the objections to it. Files without a folder are in
`js/esm/src/hubv2/`; class names lose their prefix `local-dimensions-hubv2-`. "Card" is an item of the map, "row" one of the tree, "the current one" what
the panel describes.

## 1. What shapes the rest

1. **A mark says "this person is proficient in this competency"**, in core's words `proficiency = 1`, as when somebody rates them so. It does not say that a
   course was completed: that gives the scale's default value, which may not count. Any competency takes a mark, with a rule or without, but one its rule
   completes at that moment, where a mark would change nothing.
2. **The simulation is of a person nobody has rated yet**, and says so all along. Core's "Complete" gives nothing to whoever is rated, though "Recommend" still
   asks for a review there: a rule over a marked parent is told that way.
3. **A press marks and does not select.** If it selected, nobody could look at a parent without marking it. What leads to another parent is the list of
   what follows, the search, F8 and the legend's list.
4. **It is one of what a press can mean** (`PressMode`), beside *Relate* and *Change parent*, and takes their place at once.
5. **What follows is worked out at each drawing, and never kept**: a rule saved meanwhile changes the sentence, the cards, the list and the legend together. So does what a press was refused for, which is
   told only while it is so, in *Relate* and *Change parent* too.
6. **The marks are a simulation, and the rule's window is not.** The first line says that the marks are not saved, and the window says that it changes the rule for everybody. It is the one thing that writes to the
   structure meanwhile, with its own *Undo*: no move, relation or hidden structure is taken back before the mode is over, by the key, a message or a line, and what could be taken back is kept.

## 2. What follows (`simulation.ts`)

The least set the rules lead to, so the order of the marks says nothing, as in core. Each marked one is looked at, then its direct parent: met by every child, or by the points
that are needed with no required child missing. Only a rule that completes with a value that is proficient makes the parent done, and the way goes on from it. A rule that does
nothing is not even judged, as core returns before it reads it; another plugin's is not known.

`tests/fixtures/core_simulation_cases.json` has 43 cases. Core runs them (`core_simulation_facts_test`), each in both orders of the marks, and so does Jest. Where the two differ, core is right.

**One reading of a rule, the newest** (`completion.ruleAt()`), for the panel and for this: each reading has the order it was asked for. What a child gives comes from its parent's rule by the
same reading (`partOf()`), and not from the lens's index.

**What somebody else changes meanwhile.** A competency read with another number of children than its branch is put together with them once they are read, and the insights that come meanwhile wait for that (`recount.ts`). Where
they cannot be read the branch is stale (`tree.Branch`): its rule is told as one nobody could count for, and never as met. It is read from its start by whatever asks for anything of it next. A mark whose competency is not in the tree any more is asked about (`useawaymarks.ts`): it goes
with one that is gone for good and stays with one that was moved. What is told is then of the last mark that is there. What the rule's window reads is judged at once.

## 3. What is shown

| It is | Sign | Card | Line to its parent |
|---|---|---|---|
| marked by the person | full circle with a tick | `success-tint`, 2 px `success-ink` | 3 px `success-ink` where the rule above counts it |
| completed by its rule | ring with a tick | the same | the same |
| where the chain stops | ring with a square | `surface`, 2 px `info-ink` | as ever, with a bar across it |
| enough points, a required child missing | circle with an exclamation mark | as the lens has it | as ever |
| anybody else | empty ring | as the lens has it | as ever |

- **The sign** is a disc of 1.25 rem over the card's top end corner, where it takes nothing from the name. It keeps its size on the screen down to 40 %, but for the empty one, which goes small: from
  far only what tells something is seen. On a row of the tree or of the board it stands at the end, with the numbers of the rule, which never give way; points have their unit.
- **The line of a card** has what came of its rule first, since the end is what is cut, then how far it is, then what it gives its parent. Over a marked parent it says so:
  "Marked by you · rule: 1 of 3 children", or the mark would hide that its rule was not met.
- **A lens paints in the information tone; *done* is the one thing in the success tone**, because it is a state and not a value of the lens. The two inks are 1.05:1 from each other, so width and shape tell
  them apart. While it is on no other line is coloured.
- **The current one keeps its own edge** over any of them.
- **In a name** the state comes first, then the numbers, then what it gives.
- **The legend** has three entries in the place of the lens's: marked, completed by their rule, the chain stops; and, only while somebody has them, a required child missing and a rule that can never be met, since from far
  away no words are left on the map to tell those. It is folded as the mode begins on a low map, and where the size of the page's text leaves the map no height; in the tree too, in a window that is low or slim by the
  size of that text (`usetextroom.ts`).
- **On a board read from far** the name of a row ends before the sign on its corner.
- **A chain stops only where something is done**: a rule that does nothing stops it from the start, but there is no chain yet.

**The capsule** has for whom it holds in its first line, which never gives way, then the result of the last press, each name cut by itself. It stands out by its weight there and has no quotes, one of which would go with what is cut; the tooltip and what is heard have them. In one line a second sentence is dropped before a name of the first is cut. Where the map or the window is low the first line is shorter, and the
second has what came of the parent alone, with its name last. Then *What follows (n)*, *Start again* and the way out, which is not
called *Done*: in Portuguese that is the word for completing a competency.

**The list** (`SimList.tsx`) has a row for each parent the marks have reached, each chain from its lowest one up: the name, which goes there, whom it is under, what came of the rule, the required children that
are missing by name, how many are not loaded. Where the chain stops it says what gets past it, with the button that does it, since on a narrow page the panel is out of reach; the same button takes the mark off. *Set the rule* is the registry's own action, for
whoever manages that competency; the window gives the focus back to the list's button.

**The panel** says the same of the current one under *In the simulation*, right under how it is completed.

## 4. What the map gives back

What says what a press means lies over the map's head, or at the foot of a narrow page. As it comes the card with the Tab stop is brought clear of it, or a map that stood over the whole tree is put over that again in the
room that is left (`useuncovered.ts`); in a low window the page goes to the map first. It is so for *Relate* and *Change parent* too, whose capsule lay over the current card. The map's first cards, as the domains of the board, come from under it too the first time it stands over the map, as far as the
current card stays clear. It is once for each
mode, wherever the capsule stands: as the view changes, only a card in sight that it comes to lie on is brought from under it. In a low window with the tree alone the page gives the outline the window before the list scrolls, or
the row that the keys go to would be over the list's own head (`scroller.ts`). The structure, which has the focus as a mode begins with nobody chosen, is not drawn as refused for that (`usegivenfocus.ts`).

## 5. Where it differs from board 17

The parent keeps its own edge; the sign is on the corner and is no box, which means "picked"; there is no bar on a card, where a full one on a rule that stops would read as "completed"; the outcome is before the numbers; the lens alone does
not begin it; the rule's other lines are not coloured while it is on; and it has two more doors, in the legend of the lens and in the panel.

## 6. Left out

Keeping a simulation; a person's own ratings as the start, which needs a service; *Mark every child*.
