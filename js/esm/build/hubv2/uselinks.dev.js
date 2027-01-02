var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The links of one competency, from the press to the last answer: every request of the window "Link courses and activities"
 * (LinksWindow.tsx), what is written of each link (rowwrites.ts) and what the two lists hold (courselinks.ts, linkables.ts).
 *
 * Each change is written at once. What is read and what is written may cross, so a reading of the list is asked again when a link
 * was made or removed after it was asked for, and one that is of before an outcome does not take it back.
 *
 * It outlives its window: a write that is out when the window closes goes on, with what waited after it, and what went wrong with
 * it is told where the person is. Once the last has ended, and only when something was written, the competency is read again.
 *
 * What was written ends the offer to undo the last move, at the first write and once: a later one may come when the window is gone
 * and somebody has moved something since.
 *
 * @module     local_dimensions/hubv2/uselinks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef, useState } from "react";
import { notifyError } from "./amd";
import {
  NO_LINKS,
  PAGE,
  PAGE_MAX,
  activityJoined,
  activityLink,
  activityOutcome,
  activityParted,
  asked,
  countsOf,
  courseLink,
  isLinked,
  isWhole,
  joined,
  led,
  neverHappens,
  paged,
  parted,
  reopened,
  reread,
  searched,
  shownCourses,
  toggled,
  unread,
  withActivities,
  withLink
} from "./courselinks";
import * as choices from "./linkables";
import { isGone, isRefusal, reasonOf } from "./moves";
import { track } from "./pending";
import {
  courseLinks,
  linkCourse,
  linkModule,
  linkableCourses,
  moduleLinks,
  setCourseOutcome,
  setModuleOutcome,
  unlinkCourse,
  unlinkModule
} from "./repository";
import { IDLE, ask as askWrite, ended, isUnsettled, judge } from "./rowwrites";
import { fill, fillCount, fillObject } from "./strings";
import { useWhenGone } from "./whengone";
const keyOf = /* @__PURE__ */ __name(({ kind, id }) => `${kind}:${id}`, "keyOf");
const send = /* @__PURE__ */ __name(async (competency, target, command) => {
  const iscourse = target.kind === "course";
  try {
    switch (command.kind) {
      case "link":
        return iscourse ? { end: { kind: "stored" }, row: { ...await linkCourse(competency, target.id), modulecount: null } } : { end: { kind: "stored" }, outcome: await linkModule(competency, target.id) };
      case "remove":
        return { end: { kind: await (iscourse ? unlinkCourse : unlinkModule)(competency, target.id) ? "stored" : "gone" } };
      default: {
        const isstored = await (iscourse ? setCourseOutcome : setModuleOutcome)(competency, target.id, command.value);
        return { end: isstored ? { kind: "stored" } : { kind: "lost", read: false } };
      }
    }
  } catch (error) {
    if (!isRefusal(error)) {
      return { end: { kind: "lost", read: false } };
    }
    if (isGone(error) && command.kind !== "link") {
      return { end: { kind: "gone" } };
    }
    const isfault = error.errorcode === "codingerror";
    return { end: { kind: "refused", words: reasonOf(error), isfault } };
  }
}, "send");
const linksSession = /* @__PURE__ */ __name((outside) => {
  const { labels, competency: { id: competency } } = outside;
  const { origin } = window.location;
  let state = {
    linked: { ...NO_LINKS, canlink: outside.visible ? null : false },
    linkable: choices.NO_CHOICES,
    writes: {},
    said: { words: "" }
  };
  const listeners = /* @__PURE__ */ new Set();
  const subjects = {};
  let written = false;
  let closed = false;
  const asks = { linked: 0, add: 0 };
  const opened = {};
  let clock = 0;
  const stamps = {};
  const changes = {};
  const isMoot = /* @__PURE__ */ __name((key, { out, told }) => {
    const { target } = subjects[key];
    return out === null && told !== null && !isLinked(state.linked, target.kind === "activity" ? target.course : target.id) && (target.kind === "activity" || told.kind === "unknown" && told.command.kind !== "link");
  }, "isMoot");
  const hushed = /* @__PURE__ */ __name((which) => {
    const some = Object.entries(state.writes).filter(([key, writes]) => which(key, writes));
    return some.length === 0 ? state.writes : { ...state.writes, ...Object.fromEntries(some.map(([key, writes]) => [key, { ...writes, told: null }])) };
  }, "hushed");
  const put = /* @__PURE__ */ __name((change) => {
    state = { ...state, ...change };
    state = { ...state, writes: hushed(isMoot) };
    listeners.forEach((heard) => heard());
  }, "put");
  const putLinked = /* @__PURE__ */ __name((linked) => put({ linked }), "putLinked");
  const say = /* @__PURE__ */ __name((words) => put({ said: { words } }), "say");
  const newerThan = /* @__PURE__ */ __name((kind, since) => (id) => {
    const key = keyOf({ kind, id });
    return Boolean(state.writes[key]?.out) || (stamps[key] ?? 0) > since;
  }, "newerThan");
  const answered = /* @__PURE__ */ __name((kind, since, has) => hushed((key, { told }) => {
    const { target } = subjects[key];
    return told?.kind === "unknown" && target.kind === kind && has(target) && !newerThan(kind, since)(target.id);
  }), "answered");
  const readShown = /* @__PURE__ */ __name(async (query, wanted) => {
    const courses = [];
    for (; ; ) {
      const limit = Math.min(PAGE_MAX, wanted - courses.length);
      const answer = await courseLinks(competency, { query, exclude: courses.map(({ id }) => id), limit });
      courses.push(...answer.items.map((row) => courseLink(row, origin)));
      const done = answer.items.length < limit;
      if (done || courses.length >= wanted) {
        return { courses, total: answer.total, canlink: answer.canlink, done };
      }
    }
  }, "readShown");
  const foundWords = /* @__PURE__ */ __name((step) => {
    const { query, total } = state.linked;
    if (step === "first" && query !== "") {
      return fillCount(labels, "hubv2_searchresults", total);
    }
    return total === 0 ? labels.central_links_nocourses : shownWords(countsOf(state.linked));
  }, "foundWords");
  const shownWords = /* @__PURE__ */ __name(({ shown, total }) => fillObject(labels.hubv2_usage_shown, { shown: String(shown), total: String(total) }), "shownWords");
  const readLinked = /* @__PURE__ */ __name(async (step, says = true, settles = false) => {
    const ask = ++asks.linked;
    putLinked(asked(state.linked, step));
    const { query } = state.linked;
    const shown = shownCourses(state.linked);
    const since = clock;
    try {
      const page = step === "again" ? await readShown(query, Math.max(PAGE, shown.length)) : await courseLinks(competency, { query, exclude: shown, limit: PAGE }).then(({ items, ...rest }) => ({ ...rest, courses: items.map((row) => courseLink(row, origin)), done: items.length < PAGE }));
      if (ask !== asks.linked) {
        return;
      }
      if ((changes.courses ?? 0) > since) {
        await readLinked(step, says, settles);
        return;
      }
      const read = new Set(page.courses.map(({ id }) => id));
      const iswhole = isWhole(state.linked, page);
      put({
        linked: (step === "again" ? reread : paged)(state.linked, page, newerThan("course", since)),
        writes: settles ? answered("course", since, ({ id }) => iswhole || read.has(id)) : state.writes
      });
      if (says) {
        say(foundWords(step));
      }
    } catch (error) {
      if (ask !== asks.linked) {
        return;
      }
      if (isGone(error)) {
        outside.onGone();
        return;
      }
      putLinked(unread(state.linked));
      say(labels.hubv2_links_unread);
    }
  }, "readLinked");
  const readLinkable = /* @__PURE__ */ __name(async (step, settles = false) => {
    const ask = ++asks.add;
    put({ linkable: choices.asked(state.linkable, step) });
    const { query, rows } = state.linkable;
    const since = clock;
    try {
      const { items, total } = await linkableCourses(competency, query, rows.map(({ id }) => id), choices.PAGE);
      if (ask !== asks.add) {
        return;
      }
      if ((changes.courses ?? 0) > since) {
        await readLinkable(step, settles);
        return;
      }
      put({
        linkable: choices.paged(state.linkable, { items, total, done: items.length < choices.PAGE }),
        writes: settles ? answered("course", since, (target) => items.some(({ id }) => id === target.id)) : state.writes
      });
      const counts = choices.countsOf(state.linkable, (id) => isLinked(state.linked, id));
      const isempty = counts.total === 0 && query === "";
      say(step === "first" && query !== "" ? fillCount(labels, "hubv2_searchresults", counts.total) : isempty && labels.hubv2_links_nochoice || shownWords(counts));
    } catch {
      if (ask === asks.add) {
        put({ linkable: choices.unread(state.linkable) });
        say(labels.hubv2_links_unread);
      }
    }
  }, "readLinkable");
  const readActivities = /* @__PURE__ */ __name(async (course, says, settles = false) => {
    const ask = opened[course] = (opened[course] ?? 0) + 1;
    const since = clock;
    const answer = await moduleLinks(competency, course).catch(() => null);
    if (ask !== opened[course]) {
      return "";
    }
    if ((changes[`in:${course}`] ?? 0) > since) {
      return readActivities(course, says, settles);
    }
    put({
      linked: withActivities(state.linked, course, answer && {
        linked: answer.linked.map((row) => activityLink(row, origin)),
        available: answer.available.map(({ cmid, name: name2, modtype }) => ({ id: cmid, name: name2, type: modtype })),
        canmanage: answer.canmanage
      }, newerThan("activity", since)),
      writes: settles && answer ? answered("activity", since, (target) => target.kind === "activity" && target.course === course) : state.writes
    });
    const { name = "", count = 0 } = state.linked.links[course] ?? {};
    const failure = answer ? "" : `${name}: ${labels.hubv2_links_unread_activities}`;
    if (says && !closed) {
      const there = count ? fillCount(labels, "hubv2_links_count", count) : labels.hubv2_links_noactivity;
      say(failure || `${name}: ${there}`);
    }
    return failure;
  }, "readActivities");
  const look = /* @__PURE__ */ __name(async (target) => {
    try {
      if (target.kind === "course") {
        const [row2] = (await courseLinks(competency, { only: target.id })).items;
        return { found: { linked: Boolean(row2), outcome: row2?.ruleoutcome ?? 0 }, row: row2 };
      }
      const row = (await moduleLinks(competency, target.course)).linked.find(({ cmid }) => cmid === target.id);
      return { found: { linked: Boolean(row), outcome: row?.ruleoutcome ?? 0 } };
    } catch {
      return null;
    }
  }, "look");
  const settle = /* @__PURE__ */ __name((target, islinked, { outcome, row }, stays) => {
    const { linked } = state;
    if (target.kind === "activity") {
      const { id: id2, course } = target;
      const link = linked.open[course]?.linked.find((one) => one.id === id2);
      if (!islinked) {
        putLinked(activityParted(linked, course, id2, stays));
      } else if (link && !link.gone) {
        putLinked(outcome === void 0 ? linked : activityOutcome(linked, course, id2, outcome));
      } else {
        putLinked(activityJoined(linked, course, id2, outcome ?? 0));
      }
      return;
    }
    const { id } = target;
    const waslinked = isLinked(linked, id);
    if (!islinked) {
      put({
        linked: parted(linked, id, stays),
        linkable: waslinked ? choices.turned(state.linkable, id, false) : state.linkable
      });
    } else if (waslinked) {
      putLinked(outcome === void 0 ? linked : withLink(linked, id, { outcome }));
    } else if (row) {
      put({ linked: joined(linked, courseLink(row, origin)), linkable: choices.turned(state.linkable, id, true) });
    }
  }, "settle");
  const isInVain = /* @__PURE__ */ __name((target) => {
    const link = target.kind === "course" ? state.linked.links[target.id] : state.linked.open[target.course]?.linked.find(({ id }) => id === target.id);
    return link !== void 0 && neverHappens(link, link.outcome);
  }, "isInVain");
  const lookBehind = /* @__PURE__ */ __name(async (target) => {
    const course = target.kind === "activity" ? target.course : target.id;
    const link = state.linked.links[course];
    const answer = await courseLinks(competency, { only: course }).catch(() => null);
    if (!answer) {
      return "";
    }
    if (target.kind === "course") {
      if (!answer.canlink) {
        putLinked({ ...state.linked, canlink: false });
      }
      return answer.canlink ? "" : labels.hubv2_links_hiddenfw;
    }
    if (answer.items.length > 0 || !link) {
      return "";
    }
    changes.courses = ++clock;
    settle({ kind: "course", id: course }, false, {}, true);
    return `${link.name}: ${labels.hubv2_links_gone}`;
  }, "lookBehind");
  const wordsOf = /* @__PURE__ */ __name((target, command, end) => {
    const { name } = subjects[keyOf(target)];
    switch (end.kind) {
      case "stored": {
        const words = command.kind === "outcome" ? `${name}: ${labels.hubv2_links_saved}` : fill(command.kind === "link" ? labels.hubv2_links_made : labels.hubv2_links_unmade, name);
        return command.kind === "remove" || !isInVain(target) ? words : `${words.replace(/\.$/, "")}. ${labels.hubv2_links_never}.`;
      }
      case "gone":
        return `${name}: ${labels.hubv2_links_gone}`;
      case "refused":
        return `${name}: ${fill(labels.hubv2_links_notsaved, end.words)}`;
      default:
        return `${name}: ${labels.hubv2_links_unknown}`;
    }
  }, "wordsOf");
  const carryOut = /* @__PURE__ */ __name(async (target, command, doubt) => {
    const { end, ...sent } = await send(competency, target, command);
    const isdoubtful = end.kind === "lost" || doubt;
    const seen = isdoubtful && !state.writes[keyOf(target)].next ? await look(target) : null;
    const told = isdoubtful ? judge(command, end, seen?.found ?? null) : end;
    if (seen) {
      return { end: told, islinked: seen.found.linked, known: { outcome: seen.found.outcome, row: seen.row } };
    }
    const known = command.kind === "outcome" ? { outcome: command.value } : sent;
    return {
      end: told,
      islinked: told.kind !== "gone" && command.kind !== "remove",
      known: told.kind === "stored" || told.kind === "gone" ? known : null
    };
  }, "carryOut");
  const readAfter = /* @__PURE__ */ __name(async (target, course, command) => {
    const { said } = state;
    await readActivities(course, false);
    if (command.kind === "link" && isInVain(target) && state.said === said && !closed) {
      say(wordsOf(target, command, { kind: "stored" }));
    }
  }, "readAfter");
  const run = /* @__PURE__ */ __name(async (target) => {
    const key = keyOf(target);
    for (; ; ) {
      const { out: command, doubt } = state.writes[key];
      if (!command) {
        return;
      }
      const { end, islinked, known } = await carryOut(target, command, doubt);
      const why = command.kind === "link" && end.kind === "refused" && end.isfault ? await lookBehind(target) : "";
      stamps[key] = ++clock;
      if (command.kind !== "outcome" || !islinked) {
        changes[target.kind === "course" ? "courses" : `in:${target.course}`] = clock;
      }
      if (known) {
        settle(target, islinked, known, end.kind === "gone");
      }
      const next = ended(state.writes[key], end);
      put({ writes: { ...state.writes, [key]: next } });
      if (next.out) {
        continue;
      }
      const words = why || wordsOf(target, command, end);
      if (!closed) {
        say(words);
      } else if (end.kind !== "stored") {
        outside.onLate(words);
      }
      if (target.kind === "activity" && command.kind !== "outcome" && end.kind === "stored" && !closed) {
        track("links", readAfter(target, target.course, command)).catch(notifyError);
      }
    }
  }, "run");
  const isWriting = /* @__PURE__ */ __name(() => Object.values(state.writes).some(({ out }) => out !== null), "isWriting");
  const write = /* @__PURE__ */ __name((target, name, command) => {
    const key = keyOf(target);
    const before = state.writes[key] ?? IDLE;
    subjects[key] = { target, name };
    put({ writes: { ...state.writes, [key]: askWrite(before, command) } });
    if (before.out) {
      return;
    }
    if (!written) {
      written = true;
      outside.onFirst();
    }
    outside.onWorking(1);
    track("links", run(target)).catch(notifyError).finally(() => {
      outside.onWorking(-1);
      if (closed && !isWriting()) {
        outside.onSettled();
      }
    });
  }, "write");
  return {
    /**
     * What the window draws.
     *
     * @returns {object} It.
     */
    state: /* @__PURE__ */ __name(() => state, "state"),
    /**
     * Hear of each change.
     *
     * @param {Function} heard Called after each.
     * @returns {Function} Ends it.
     */
    subscribe: /* @__PURE__ */ __name((heard) => {
      listeners.add(heard);
      return () => listeners.delete(heard);
    }, "subscribe"),
    /**
     * Read the list's beginning, and that of the other where the window opens on it.
     *
     * @param {string} first The list it opens on.
     * @returns {void}
     */
    start: /* @__PURE__ */ __name((first = "linked") => {
      track("links", readLinked("first", first === "linked")).catch(notifyError);
      if (first === "add") {
        track("links", readLinkable("first")).catch(notifyError);
      }
    }, "start"),
    /**
     * The window is gone. What is out goes on.
     *
     * @returns {void}
     */
    close: /* @__PURE__ */ __name(() => {
      closed = true;
      asks.linked++;
      asks.add++;
      if (written && !isWriting()) {
        outside.onSettled();
      }
    }, "close"),
    /**
     * Change the text of a search.
     *
     * @param {string} tab Which list's.
     * @param {string} text The text.
     * @returns {void}
     */
    type: /* @__PURE__ */ __name((tab, text) => tab === "linked" ? putLinked({ ...state.linked, typed: text }) : put({ linkable: { ...state.linkable, typed: text } }), "type"),
    /**
     * Look for what was typed, unless the list is of it already.
     *
     * @param {string} tab Which list's.
     * @returns {void}
     */
    find: /* @__PURE__ */ __name((tab) => {
      const list = tab === "linked" ? state.linked : state.linkable;
      const query = list.typed.trim();
      if (query === list.query) {
        return;
      }
      if (tab === "linked") {
        putLinked(searched(state.linked, query));
        track("links", readLinked("first")).catch(notifyError);
      } else {
        put({ linkable: { ...state.linkable, query } });
        track("links", readLinkable("first")).catch(notifyError);
      }
    }, "find"),
    /**
     * Read the next page, once, when there is one.
     *
     * @param {string} tab Which list's.
     * @returns {void}
     */
    more: /* @__PURE__ */ __name((tab) => {
      if (tab === "linked" && !state.linked.reading) {
        track("links", readLinked("more")).catch(notifyError);
      } else if (tab === "add" && !state.linkable.reading) {
        track("links", readLinkable("more")).catch(notifyError);
      }
    }, "more"),
    /**
     * Read what is shown once more. What was said of a write goes, but of one that is out, and of one that nobody answered:
     * that goes with the reading that has what is stored of it, and stays when there is none. A course that is closed over such
     * an activity is read too, or its own would never go.
     *
     * @param {string} tab The list in sight.
     * @returns {void}
     */
    again: /* @__PURE__ */ __name((tab) => {
      if (state.linked.reading && state.linked.reading !== "more") {
        return;
      }
      put({ writes: hushed((key, { out, told }) => !out && told?.kind !== "unknown") });
      const first = state.linked.failed === "first";
      const inside = Object.keys(state.writes).filter((key) => state.writes[key].told?.kind === "unknown").flatMap((key) => {
        const { target } = subjects[key];
        return target.kind === "activity" ? [target.course] : [];
      });
      const courses = [.../* @__PURE__ */ new Set([...Object.keys(state.linked.open).map(Number), ...inside])];
      track("links", Promise.all([
        readLinked(first ? "first" : "again", tab === "linked", true),
        ...tab === "add" && state.linked.canlink !== false ? [readLinkable("first", true)] : [],
        ...courses.map((course) => readActivities(course, false, true))
      ]).then((ends) => {
        const failure = ends.find((words) => words);
        if (failure && tab === "linked" && !closed && !state.linked.failed) {
          say(failure);
        }
        return void 0;
      })).catch(notifyError);
    }, "again"),
    /**
     * Read again what could not be read.
     *
     * @param {string} tab Which list's.
     * @returns {void}
     */
    retry: /* @__PURE__ */ __name((tab) => {
      if (tab === "linked") {
        track("links", readLinked(state.linked.failed ?? "first", true, true)).catch(notifyError);
      } else {
        track("links", readLinkable(state.linkable.failed ?? "first", true)).catch(notifyError);
      }
    }, "retry"),
    /**
     * A list comes into sight.
     *
     * @param {string} tab Which.
     * @returns {void}
     */
    show: /* @__PURE__ */ __name((tab) => {
      if (tab === "linked" && state.linked.stale && !state.linked.reading) {
        track("links", readLinked("again")).catch(notifyError);
      }
      const { total, reading, failed, stale } = state.linkable;
      if (tab === "add" && !reading && state.linked.canlink !== false && (total === null ? !failed : stale)) {
        track("links", readLinkable(total === null ? "first" : "again")).catch(notifyError);
      }
    }, "show"),
    /**
     * Open a course, or close it.
     *
     * @param {number} course The course.
     * @returns {void}
     */
    toggle: /* @__PURE__ */ __name((course) => {
      putLinked(toggled(state.linked, course));
      if (state.linked.open[course]) {
        track("links", readActivities(course, true)).catch(notifyError);
      }
    }, "toggle"),
    /**
     * Read a course's activities again after they could not be.
     *
     * @param {number} course The course.
     * @returns {void}
     */
    reopen: /* @__PURE__ */ __name((course) => {
      putLinked(reopened(state.linked, course));
      track("links", readActivities(course, true, true)).catch(notifyError);
    }, "reopen"),
    /**
     * Lead to a course that was linked in the other list.
     *
     * @param {number} course The course.
     * @returns {void}
     */
    lead: /* @__PURE__ */ __name((course) => {
      const { query } = state.linked;
      putLinked(led(state.linked, course));
      if (query !== "") {
        track("links", readLinked("first")).catch(notifyError);
      }
      track("links", readActivities(course, true)).catch(notifyError);
    }, "lead"),
    /**
     * Link a course, or an activity.
     *
     * @param {object} target It.
     * @param {string} name Its name.
     * @returns {void}
     */
    link: /* @__PURE__ */ __name((target, name) => write(target, name, { kind: "link" }), "link"),
    /**
     * Choose what completing it does.
     *
     * @param {object} target It.
     * @param {string} name Its name.
     * @param {number} value The outcome.
     * @returns {void}
     */
    outcome: /* @__PURE__ */ __name((target, name, value) => write(target, name, { kind: "outcome", value }), "outcome"),
    /**
     * Remove its link.
     *
     * @param {object} target It.
     * @param {string} name Its name.
     * @returns {void}
     */
    remove: /* @__PURE__ */ __name((target, name) => write(target, name, { kind: "remove" }), "remove"),
    /**
     * Send again what nobody answered.
     *
     * @param {object} target It.
     * @returns {void}
     */
    resend: /* @__PURE__ */ __name((target) => {
      const key = keyOf(target);
      const told = state.writes[key]?.told;
      if (told?.kind === "unknown") {
        write(target, subjects[key].name, told.command);
      }
    }, "resend"),
    /**
     * The links of which something waits, or of which it is not known what became.
     *
     * @returns {Array} Their names.
     */
    unsettled: /* @__PURE__ */ __name(() => Object.entries(state.writes).filter(([, writes]) => isUnsettled(writes)).map(([key]) => subjects[key].name), "unsettled")
  };
}, "linksSession");
const useLinks = /* @__PURE__ */ __name((labels, moves, host) => {
  const [layer, setLayer] = useState(null);
  const layerRef = useRef(null);
  const closing = useRef(null);
  const [working, setWorking] = useState(false);
  const out = useRef(0);
  const serial = useRef(0);
  const whenGone = useWhenGone(layer);
  const close = /* @__PURE__ */ __name(() => {
    const end = closing.current;
    closing.current = null;
    layerRef.current = null;
    setLayer(null);
    end?.();
  }, "close");
  return {
    layer,
    working,
    /**
     * Whether a window is open.
     *
     * @returns {boolean} Whether one is.
     */
    open: /* @__PURE__ */ __name(() => layerRef.current !== null, "open"),
    /**
     * Whether something is being written.
     *
     * @returns {boolean} Whether it is.
     */
    busy: /* @__PURE__ */ __name(() => out.current > 0, "busy"),
    /**
     * Open the window of a competency's links. A second press while one is open does nothing.
     *
     * @param {object} node The competency.
     * @param {boolean} visible Whether its structure is.
     * @param {string} first The list it opens on.
     * @returns {void}
     */
    ask: /* @__PURE__ */ __name(({ id, shortname: name }, visible, first = "linked") => {
      if (layerRef.current) {
        return;
      }
      const session = linksSession({
        labels,
        competency: { id, name },
        visible,
        /**
         * The first write ends the offer to undo the last move.
         *
         * @returns {void}
         */
        onFirst: /* @__PURE__ */ __name(() => moves.wrote(), "onFirst"),
        /**
         * Hold what draws the tab again back while something is written.
         *
         * @param {number} change One more, or one less.
         * @returns {void}
         */
        onWorking: /* @__PURE__ */ __name((change) => {
          out.current += change;
          setWorking(out.current > 0);
        }, "onWorking"),
        /**
         * Tell what went wrong where the person is.
         *
         * @param {string} words The words.
         * @returns {void}
         */
        onLate: /* @__PURE__ */ __name((words) => {
          const text = `${fill(labels.hubv2_links_title, name)}. ${words}`;
          moves.tell({ text, said: text, failed: true });
        }, "onLate"),
        /**
         * The competency is not there any more.
         *
         * @returns {void}
         */
        onGone: /* @__PURE__ */ __name(() => {
          if (layerRef.current?.session === session) {
            const gone = whenGone();
            close();
            gone.then(() => host.current.gone(id, name)).catch(notifyError);
          }
        }, "onGone"),
        /**
         * Read the competency again.
         *
         * @returns {void}
         */
        onSettled: /* @__PURE__ */ __name(() => {
          host.current.reread(id).catch(notifyError);
        }, "onSettled")
      });
      layerRef.current = { serial: ++serial.current, id, name, first, session };
      closing.current = session.close;
      setLayer(layerRef.current);
    }, "ask"),
    close
  };
}, "useLinks");
export {
  keyOf,
  linksSession,
  useLinks
};
//# sourceMappingURL=uselinks.dev.js.map
