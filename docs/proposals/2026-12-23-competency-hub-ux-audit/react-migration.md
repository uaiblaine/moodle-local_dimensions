# Moving the hub's windows to React (2026-12-23)

The owner: the React Flow workspace is for Moodle 5.3 and later only, so the package should also move to React what is
worth moving among the hub's windows and other interface parts. The plugin declares `$plugin->supported = [503, 503]`
already, so nothing here has to work on an older branch.

## 1. What decides it

Read in the plugin and in core 5.3 on 2026-12-23:

1. **The competency's form cannot be redrawn whole.** An administrator can add custom fields of any type to it
   (`customfield.php`), it holds Moodle's text editor and two image uploads, and no web service saves most of that: only
   the five appearance fields have one (`local_dimensions_set_competencies_appearance`). A form written by hand in React
   would silently drop the fields a site has added.
2. **Core 5.3 has no React window, text field, select, search field or toast**, and its design system (5.3.0) has none
   either. It does have Button, Checkbox, Switch, Dropdown, Badge and Tooltip. The hub's own `Dialog.tsx` is the window.
3. **Core's form can live inside a React window.** `core_form/dynamicform` draws any form in a container it is given,
   validates it and saves it. React must leave that container alone.
4. **The classic view and the Learning plans tab use the same windows** (`structure.js`, `plans.js`). Whatever moves while
   Classic exists is drawn twice until Classic goes.

## 2. What moves, what stays

| Part | Today | Proposed | Stage |
|---|---|---|---|
| Edit or add a competency | `core_form/modalform` | **A React window around core's form**: header, sticky buttons, sections, the way back of the focus. The fields stay core's | R1 |
| Contrast panel and colour swatch | AMD, injected by the PHP form (`contrast.js` 566 lines, `colour_swatch.js` 130) | **React**, one component for the form and for the appearance window; the arithmetic joins `contrast.ts`, which has half of it | R1 |
| Create or edit a framework | `core_form/modalform` | React window around core's form, as above. Its fields are few, but its description is an editor too | R1 |
| Set appearance, for several and for one | React, five fields and a bare ratio | React, with the panel (board 18) | S6 |
| Framework list, its actions, hide and show | A native select and a Bootstrap menu outside the React root | **React** (board 20) | S5 |
| Context: system or category | Mustache and core's autocomplete | React in the hub's bar, on the same service. The Learning plans tab keeps today's | S5 |
| Set the rule | `core/modal` and Mustache, 206 lines | **React**, beside the simulation of S10 | R2 |
| Courses and activities linked | `core/modal`, Mustache and core's autocomplete, 954 lines | **React.** The largest, and the most used | R2 |
| Related competencies | `core/modal` and a tree in Mustache, 298 and 533 lines | **React**: the search of S8, with the list and its undo. The tree browser stays for the Learning plans tab | S8 |
| Configure the scale | `core/modal` and Mustache for a framework, core's own for a competency | React for the framework's; the competency's is core's (`tool_lp/scaleconfig`) and stays | R2 |
| Confirmations: delete, a rule about to be erased, delete refused | `core/notification` | **React**, so that the sentence can carry the way out ("Hide it instead") | R2 |
| Messages after an action | `core/toast` | React, because they need "Undo" | S3 |
| Lists of use, move, menus, palette, search, lens panel, dock | React | no change of technique | |
| Import a CSV | A form with a file picker; only the form runs the import | **Stays core's**, in a React window for the same look | R2 |
| Images, text editor, fields the site adds | Core | **Stay core's**, inside the form | |
| Classic view, Learning plans tab | AMD | **Stay** until O16 and a project of their own | |

The four large ones that move whole (courses and activities, related, rule, a framework's scale) are 1,616 of the 6,441
lines of AMD dialogues. They leave the plugin only when their last caller does.

## 3. The stages

| Stage | What goes in | What stays out | Gate |
|---|---|---|---|
| **R1** Windows | The window around core's form, with its own test page; the competency's and the framework's forms in it; the contrast panel in React, for the form; labels above their fields beside the panel; the form opened at a given section | rewriting any field | Tier 3 with Behat: a form that saves files and custom fields. Right after S1, whose double click opens it |
| **R2** The rest | Rule, courses and activities, scale of a framework, confirmations, the import's window | the Learning plans tab | Tier 3 with Behat, one pull request for each window. After S6 and the answer to O24 |

**What R1 must prove before anything is built on it:**

- the text editor's own windows and the file picker open over the React window, take the focus and give it back;
- closing with something typed asks first. This is new: core's form window closes without a word
  (`core_form/modalform`), so the classic view still does;
- an error from the server shows on its field, and the focus goes there;
- a custom field of a type the plugin does not know, added by the site, is drawn and saved;
- the form's data and files are the same as today's window saves, by a test that runs both.

## 4. What R1 found

- **Core's form lives well inside React.** `core_form/dynamicform` draws in one element React never looks into. What
  `modalform` does and it does not is done by the window: CRLF line ends, the form's buttons after a lost request, the
  help icons.
- **An AMD page can hold a React component, with no code of its own.** Every page of 5.3 loads
  `@moodle/lms/core/react_autoinit`, whose `MutationObserver` mounts `data-react-component` in content that arrives later
  and unmounts it when the content goes. So a form drawn by PHP places the contrast panel itself, and one component serves
  the workspace's window, the classic list's dialogue and the Learning plans tab's. The AMD modules and the template are
  gone.
- Such a component is a root of its own: the plugin's per-file build serves it (three modules), not the bundle, and its
  words travel in its props. It reads and writes core's fields as a person would, or core does not see the change.
- **A React window from an AMD page** should work the same way, with a component that mounts itself open. It was not
  tried: the classic view goes at the end of S6 (O24), so nothing needs it.
- What reloads the whole tab must wait for what is open in it: a save may be answered after its window was left.
- Core is silent in three places the window had to cover: `core/ajax` settles nothing once the session has expired or the
  page has once tried to leave; core's calendar sets its selects without a change event; and `tool_lp/dialogue` takes the
  focus with it as it closes.
- `[aria-invalid="true"]` on any element of the form stops `dynamicform` from saving.

Still to see on a site: the panel inside core's dialogues, the calendar and the editor over the window, and a screen
reader. The scenarios are in `tests/behat/hub_form_window.feature`, `hub_framework_window.feature` and
`hub_contrast_panel.feature`; the screen reader is for a person.
