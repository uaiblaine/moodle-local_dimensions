// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * The shapes the canvas receives from the page and from the hub's web services.
 *
 * @module     local_dimensions/hubv2/types
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** One value of a scale, with the marks a framework or a competency puts on it (helper::scale_values()). */
export type ScaleValue = {id: number, name: string, isdefault: boolean, proficient: boolean};

/**
 * One competency of the tree: helper::structure_nodes(), declared field for field in
 * classes/external/browse_structure.php node_structure(). Names are the plain spelling;
 * description is formatted, trusted server HTML. `activitycount` is null for a viewer some activities may be hidden
 * from, whom only the usage service tells theirs; `scalevalues` is empty when the competency uses the framework's scale,
 * and absent from an older server. `childcount` is as old as the node: a branch that is loaded has its own total.
 */
export type StructureNode = {
    id: number,
    parentid: number,
    shortname: string,
    idnumber: string,
    taxonomy: string,
    scale: string,
    scalevalues?: ScaleValue[],
    description: string,
    coursecount: number,
    activitycount: number | null,
    templatecount: number,
    depth: number,
    indent: number,
    haschildren: boolean,
    /** How many direct children it has; absent from an older server. */
    childcount?: number,
    /** Its place in the order the readings were asked for (repository.ts); absent from what came with the page, before them all. */
    readat?: number,
    canmanage: boolean,
    ruletype: string | null,
    ruleoutcome: number,
    ruleconfig: string | null,
    rulelabel: string,
    type: string,
    tag1: string,
    tag2: string,
    bgcolor: string,
    textcolor: string,
};

/** One page of a parent's direct children (local_dimensions_browse_structure). */
export type NodePage = {items: StructureNode[], total: number};

/** A competency named by id with its ancestors (search_structure, list_related_competencies). */
export type PathItem = {id: number, shortname: string, idnumber: string, path: string, pathids: number[]};

/**
 * The framework the canvas shows, and what its root node says of it (hub_map::framework_facts()). Names are the
 * plain spelling; `description` is formatted, trusted server HTML, '' when it says nothing. `taxonomies` holds the
 * term of each level the framework names, level 1 first; a deeper level is `taxonomyfallback`, as core's
 * competency_framework::get_taxonomy() reads it.
 */
export type Framework = {
    id: number,
    shortname: string,
    idnumber: string,
    description?: string,
    competencycount: number,
    canmanage: boolean,
    visible: boolean,
    contextname: string,
    scale: {name: string, values: ScaleValue[]},
    taxonomies: string[],
    taxonomyfallback: string,
};

/**
 * The commands not about one framework: creating or importing one in the tab's context, and the scales page. `contextid` and
 * `children` name what the tab lists to local_dimensions_list_frameworks.
 */
export type Structures = {
    contextid: number,
    children: boolean,
    cancreate: boolean,
    canscalespage: boolean,
    scalesurl: string,
};

/**
 * Where the hub is (hub_map::context_facts()). Names are the plain spelling: `name` is the category's own, `path` the nested
 * one, and the site has neither. `needscategory` says that a category is still to be chosen, and `id` is then 0.
 */
export type HubContext = {
    type: 'system' | 'coursecat',
    id: number,
    name: string,
    path: string,
    hidden: boolean,
    /** Whether the hub was entered from the category's menu, and stays in it. */
    locked: boolean,
    needscategory: boolean,
    /** Whether the viewer may go to the site. */
    cansystem: boolean,
    /** Whether the viewer is offered the hidden categories. */
    offershidden: boolean,
};

/**
 * A category the hub can go to (local_dimensions_search_categories). Names are the plain spelling: `ownname` is the category's
 * own, `name` the nested one. Both counts are of what is visible.
 */
export type CategoryHit = {
    id: number,
    name: string,
    ownname: string,
    frameworkcount: number,
    templatecount: number,
    hidden: boolean,
    /** Its context, and whether the viewer manages templates in it; absent from an older answer. */
    contextid?: number,
    managestemplates?: boolean,
};

/**
 * A structure of the picker (local_dimensions_list_frameworks). `canmanage` and what it tells of a hidden one are judged in
 * the context the structure lives in, never in the one the hub was entered from.
 */
export type StructureItem = {
    id: number,
    shortname: string,
    idnumber: string,
    competencycount: number,
    visible: boolean,
    canmanage: boolean,
};

/**
 * What local_dimensions_list_frameworks answers. `total` is what matches, on every page. `hidden` is how many hidden ones the
 * viewer manages here, whatever is searched for, and `hiddenmatching` how many of those match, listed or not: the open one,
 * when it is hidden, is among them and in the items too. Both are 0 for a reader.
 */
export type StructurePage = {items: StructureItem[], total: number, hidden: number, hiddenmatching: number};

/** What local_dimensions_list_frameworks is asked; what is left out takes the service's default. */
export type StructureRequest = {
    contextid: number,
    children?: boolean,
    query?: string,
    showhidden?: boolean,
    currentid?: number,
    limitfrom?: number,
    limitnum?: number,
};

/** The kinds of use, in the order they are shown (usage_access::KINDS). */
export const USAGE_KINDS = ['courses', 'activities', 'templates'] as const;

/** One kind of use. */
export type UsageKind = typeof USAGE_KINDS[number];

/**
 * How much of a kind of use the viewer may be told, on any competency (classes/local/usage_access.php): nothing, what they
 * have access to, or all there is.
 */
export type AccessWord = 'none' | 'some' | 'all';

/** The word of each kind. */
export type UsageAccess = Record<UsageKind, AccessWord>;

/** What local_dimensions_competency_usage says of one kind. The courses read are the activities' alone. */
export type UsageSummary = {access: AccessWord, total: number, matching: number, coursesread?: number, coursestotal?: number};

/** What local_dimensions_competency_usage is asked; what is left out takes the service's default. */
export type UsageRequest = {
    competencyid: number,
    kind: UsageKind,
    query?: string,
    descending?: boolean,
    limitfrom?: number,
    limitnum?: number,
    coursefrom?: number,
};

/** Where a competency is used (local_dimensions_competency_usage); a kind not asked for is empty and has no summary. */
export type Usage = {
    /** `hidden` says that learners do not see the course. */
    courses: {id: number, name: string, shortname: string, url: string, hidden?: boolean}[],
    activities: {cmid: number, name: string, coursename: string, courseshortname: string, url: string}[],
    templates: {id: number, name: string, visible: boolean}[],
    summary: Partial<Record<UsageKind, UsageSummary>>,
};

/** A course linked to a competency (local_dimensions_get_competency_links, local_dimensions_link_competency_course). */
export type CourseLinkRow = {
    courseid: number,
    fullname: string,
    shortname: string,
    visible: number,
    ruleoutcome: number,
    /** Null where the answer cannot tell: a course that was linked already is answered as a new one. */
    modulecount: number | null,
    hascompletion: number,
    canmanage: number,
    courseurl: string,
    /** Only for whoever may set the course's completion. */
    completionurl?: string,
};

/** An activity linked to a competency (local_dimensions_get_competency_module_links). */
export type ModuleLinkRow = {
    cmid: number,
    name: string,
    modtype: string,
    ruleoutcome: number,
    hascompletion: number,
    sharedcount: number,
    canmanage: number,
    /** Only for whoever may edit the activity. */
    editurl?: string,
    competenciesurl?: string,
};

/** A course that can be linked, as the server gives it (local_dimensions_search_linkable_courses). */
export type CourseChoiceRow = {id: number, fullname: string, shortname: string, courseurl: string};

/** A course that can be linked, its address '' when it is not one of this site, and an activity that can. */
export type CourseChoice = {id: number, name: string, code: string, url: string};
export type ActivityChoice = {id: number, name: string, type: string};

/** What deleting a competency involves (local_dimensions_competency_delete_check). */
export type DeleteCheck = {
    candelete: boolean,
    descendants: number,
    parenthasrule: boolean,
    /** True only for a site-level manager; otherwise the counts are presence only (0 or 1). */
    exact: boolean,
    templates: number,
    plans: number,
    courses: number,
    users: number,
    badges: boolean,
    blockedcompetencies: number,
};

/** What deleting a structure involves (local_dimensions_framework_delete_check). */
export type StructureCheck = {candelete: boolean, competencycount: number};

/**
 * How much usage the viewer is told (get_framework_insights::USAGE_*): counts, presence (0 or 1 per kind), or
 * nothing.
 */
export type UsageLevel = 'exact' | 'presence' | 'none';

/** One competency's use, by kind; only competencies with some use are listed. */
export type InsightUsage = {competencyid: number, courses: number, modules: number, templates: number, plans: number};

/** One rule: its parent, type, label, outcome, the points it asks and the children it lists (points rules only). */
export type InsightRule = {
    competencyid: number,
    // 'all', 'points', or another rule class's short name.
    type: string,
    // The rule's localised label, plain text.
    label: string,
    // 'none', 'evidence', 'complete' or 'recommend'.
    outcome: string,
    required: number,
    available: number,
    requiredchildren: number,
    children: {id: number, points: number, required: boolean}[],
    canfire: boolean,
};

/**
 * One finding of the checker: its code (string hubv2_check_<code>), the competency, what fills its words, and the first-level
 * competency it is under, itself on that level, 0 for one that is out of the tree.
 */
export type InsightCheck = {code: string, competencyid: number, params: {name: string, value: string}[], branchid: number};

/**
 * What local_dimensions_get_framework_insights answers for one framework, field for field its
 * execute_returns(). Each list holds only the competencies with something to say. `pairs` lists each
 * related pair of the framework once, the lower id first.
 */
export type Insights = {
    frameworkid: number,
    // Their place in the order the readings were asked for, as a competency's.
    readat?: number,
    exact: boolean,
    usagelevel: UsageLevel,
    usage: InsightUsage[],
    rules: InsightRule[],
    // Each with those above it, the first level first.
    relations: {competencyid: number, count: number, pathids: number[]}[],
    pairs: {a: number, b: number}[],
    // The findings in the tree's order, and the names of the first-level competencies they are under.
    checks: InsightCheck[],
    branches: {id: number, name: string}[],
    summary: {competencies: number, maxdepth: number, withrule: number, relations: number, findings: number},
};

/** What local_dimensions_set_competencies_appearance answers: the ids that changed, and every one's effective values. */
export type AppearanceAnswer = {
    changed: number[],
    competencies: {id: number, fields: {name: string, value: string}[]}[],
};

/** The options of the appearance fields that are selects, plain labels; position + 1 is what the service takes. */
export type AppearanceOptions = {tag1: string[], tag2: string[], type: string[]};

/** One row of a companion section: a plain label and value, and a tone of the hook's or '' for none. */
export type SectionRow = {label: string, value: string, tone: string};

/**
 * A section another plugin adds to the panel (local_dimensions_get_competency_panel_sections, field for field its
 * execute_returns()). Every text is plain; linkurl is a page of this site, or '' with linklabel '' for no link.
 */
export type PanelSection = {
    key: string,
    component: string,
    title: string,
    rows: SectionRow[],
    note: string,
    linklabel: string,
    linkurl: string,
};

/** A competency the canvas reveals at mount: the deep link, checked by the server against the framework shown. */
export type RevealTarget = {id: number, pathids: number[]};

/**
 * What stands in the workspace's place (hub_map::way_out()): a link, what is said while the workspace is waited for, when that
 * takes long and when it did not come, and the buttons that load the page and the tab again.
 */
export type WayOut = {
    url: string, label: string, waiting: string, slow: string, lost: string, reload: string, refresh: string,
};

/**
 * What the frame in the workspace's place shows of what is coming (hub_map::frame()): the names the server knows, '' for one there
 * is none of, which panes are drawn, and how wide they were saved, 0 for the first width.
 */
export type FrameFacts = {
    context: string,
    contexticon: string,
    structure: string,
    view: string,
    // The view of a narrow page, which draws one pane.
    narrowview: string,
    layout: 'outline' | 'map' | 'both' | 'plans' | 'none',
    outline: boolean,
    map: boolean,
    // The open template between the list and the panel, in the Learning plans tab alone. Its bar names no structure and no view.
    work?: boolean,
    panel: boolean,
    rail: boolean,
    none: boolean,
    outlinewidth: number,
    panelwidth: number,
};

/** What the page tells whether there is a framework to show or none (classes/output/hub_map.php props()). */
export type PlaceProps = {
    context: HubContext,
    /** Where to go when the workspace does not start: core's own page of the structures (hub_map::way_out()). */
    wayout: WayOut,
    /** What the frame shows until the workspace starts. */
    frame: FrameFacts,
    structures: Structures,
    /** Whether the page's language is written right to left: the tree then grows leftwards. */
    rtl: boolean,
    /** Whether the address names a competency that is not here (hub_map::link_gone()); which way it is not is never told. */
    linkgone: boolean,
};

/** The props where the context lists no framework, or waits for a category: nothing but the place and what became of the link. */
export type EmptyProps = PlaceProps & {framework: null};

/** The props of the workspace over a framework. */
export type HubProps = PlaceProps & {
    framework: Framework,
    roots: NodePage,
    pagesize: number,
    rulesmodules: {type: string, name: string}[],
    courseoutcomes: {value: number, label: string}[],
    moduleoutcomes: {value: number, label: string}[],
    reveal: RevealTarget | null,
    /** The workspace's layout when it mounts: the tab's view (structure::WORKSPACE_VIEWS). */
    layout: 'outline' | 'map' | 'both',
    /** The lens when it mounts (hub_map::LENSES): the address's, else the saved one, else none. */
    lens: 'none' | 'usage' | 'rules' | 'relations',
    /** How the map is arranged when it mounts (hub_map::ARRANGEMENTS): the saved one, else Columns; absent from an older page. */
    arrangement?: 'columns' | 'board',
    /** The bulk dock's appearance choices (hub_map::appearance_options()); null for a reader, absent from an older page. */
    appearance?: AppearanceOptions | null,
    /** Whether a plugin listens for the panel's companion sections (hub_map::has_panel_sections()); absent from an older page. */
    sections?: boolean,
    /** How much of any competency's usage the viewer may be told (usage_access::all()). */
    usageaccess: UsageAccess,
    /** What the panes were saved at, for the first paint: 0 for a width nobody chose (hub_map::PANE_WIDTHS). */
    panes: {outline: number, panel: number, panelhidden: boolean},
    /** Whether the viewer is still to be told that the classic view is gone (legacy_repair::forget_classic_hub()). */
    classicgone: boolean,
};
