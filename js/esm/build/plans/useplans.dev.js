var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The store of the Learning plans tab with its requests, and what becomes of an answer that comes late.
 *
 * The list: only the last thing asked counts. What is asked for, another context among it, changes the store with its answer; a
 * context that is refused leaves everything as it was. What was written while an answer was on its way has it asked again, since it
 * may be older than that. What could not be read is never "none": the list says that it failed, and again() asks for the same.
 *
 * A template: each reading has a number, and an answer counts while it is the last one asked of that template, and is drawn in the
 * middle while it is the one waited for there. One that is not there any more is told once; its row goes and the next is opened.
 *
 * `token` counts the person's own choices, and what the store opens by itself is none. What arrives for somebody who chose
 * something since is told with a way to it, and takes nothing.
 *
 * @module     local_dimensions/plans/useplans
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { load, notifyError } from "../hubv2/amd";
import { createLane } from "../hubv2/lane";
import { isRefusal } from "../hubv2/moves";
import { track } from "../hubv2/pending";
import { fill } from "../hubv2/strings";
import { getTemplate, listTemplates } from "./repository";
import {
  FILTERS_MAX,
  NONE,
  PAGE,
  PAGE_MOST,
  begin,
  begun,
  firstOf,
  grow,
  left,
  nearest,
  nextFrom,
  openIn,
  placeOf,
  reduce,
  sameAsked,
  sameScope
} from "./store";
const PLACE_REFUSED = ["invalidcontext", "nopermissions"];
const isPlaceRefused = /* @__PURE__ */ __name((error) => isRefusal(error) && PLACE_REFUSED.includes(String(error.errorcode)), "isPlaceRefused");
const nameOf = /* @__PURE__ */ __name((labels, scope) => (scope.kind === "whole" ? "" : scope.context.path || scope.context.name) || labels.hubplans_wholesite, "nameOf");
const reportRefusal = /* @__PURE__ */ __name((error) => {
  if (isRefusal(error)) {
    notifyError(error);
  }
}, "reportRefusal");
const createPlans = /* @__PURE__ */ __name((at, draw) => {
  let state = begun(at().start);
  let here = true;
  let asks = 0;
  let wanted = null;
  let rows = PAGE;
  let old = false;
  let onway = false;
  let asking = Promise.resolve();
  let readings = 0;
  const last = /* @__PURE__ */ new Map();
  const unsent = /* @__PURE__ */ new Map();
  let origin = { token: -1, had: null };
  const lanes = /* @__PURE__ */ new Map();
  const commit = /* @__PURE__ */ __name((action) => {
    const before = state;
    state = reduce(state, action);
    if (here && state !== before) {
      draw(state);
      if (before.detail.id !== state.detail.id || !sameScope(before.list.asked.scope, state.list.asked.scope)) {
        at().onKept?.(state);
      }
    }
  }, "commit");
  const page = /* @__PURE__ */ __name((asked, currentid, limitfrom, missing) => listTemplates({
    contextid: placeOf(asked.scope),
    // The entry of a category has what is below it, which it cannot go to.
    children: asked.scope.kind === "locked",
    competencyids: asked.has.map(({ id }) => id).join(),
    showhidden: asked.withhidden,
    sort: asked.sort,
    currentid,
    limitfrom,
    limitnum: Math.min(missing, PAGE_MOST)
  }), "page");
  const land = /* @__PURE__ */ __name((next) => {
    const moved = !sameScope(state.list.asked.scope, next.asked.scope);
    wanted = null;
    old = false;
    onway = false;
    commit({ type: "listed", list: next });
    const open = state.detail.id;
    const stands = moved ? openIn(state) : "there";
    if (open === NONE || stands === "not") {
      const first = firstOf(next);
      if (first !== NONE) {
        read(first, true).catch(notifyError);
      } else if (open !== NONE) {
        commit({ type: "dropped", id: open });
      }
    } else if (stands === "ask") {
      read(open, true).catch(notifyError);
    }
  }, "land");
  const fail = /* @__PURE__ */ __name((asked, error) => {
    const kept = state.list.asked;
    onway = false;
    if (sameScope(asked.scope, kept.scope) || !isPlaceRefused(error)) {
      commit({ type: "liststatus", status: "failed" });
      reportRefusal(error);
      return;
    }
    at().notice.tell({ text: fill(at().labels.hubplans_refused, nameOf(at().labels, asked.scope)), failed: true });
    const rest = { ...asked, scope: kept.scope };
    wanted = null;
    if (old || !sameAsked(rest, kept)) {
      ask(rest);
    } else {
      commit({ type: "liststatus", status: "ready" });
    }
  }, "fail");
  const ask = /* @__PURE__ */ __name((asked) => {
    const turn = ++asks;
    const currentid = state.detail.id;
    const missing = sameAsked(asked, state.list.asked) ? Math.max(rows, state.list.rows.length) : PAGE;
    const counts = /* @__PURE__ */ __name(() => turn === asks, "counts");
    const go = /* @__PURE__ */ __name(async () => {
      await Promise.resolve();
      if (!counts()) {
        return;
      }
      let next = begin(asked, currentid, await page(asked, currentid, 0, missing));
      while (counts() && next.rows.length < missing && left(next) > 0) {
        const longer = grow(next, await page(next.asked, currentid, nextFrom(next), missing - next.rows.length));
        if (!longer) {
          break;
        }
        next = longer;
      }
      if (counts()) {
        rows = PAGE;
        land(next);
      }
    }, "go");
    wanted = asked;
    rows = missing;
    onway = true;
    commit({ type: "liststatus", status: "reading" });
    asking = track("plans", go()).catch((error) => {
      if (counts()) {
        fail(asked, error);
      }
    });
  }, "ask");
  const askFor = /* @__PURE__ */ __name((change) => {
    old = old || state.list.status === "failed";
    ask({ ...wanted ?? state.list.asked, ...change });
  }, "askFor");
  const readList = /* @__PURE__ */ __name(() => {
    old = true;
    askFor({});
  }, "readList");
  const wrote = /* @__PURE__ */ __name(() => {
    if (onway) {
      readList();
    }
  }, "wrote");
  const lose = /* @__PURE__ */ __name((id, told) => {
    const ids = state.list.rows.map((row) => row.id);
    const open = state.detail.id === id;
    commit({ type: "dropped", id });
    const next = open ? nearest(ids, state.list.rows.map((row) => row.id), id) : null;
    if (next !== null) {
      read(next, true).catch(notifyError);
    }
    if (told) {
      at().notice.tell({ text: at().labels.hubplans_gone });
    }
    if (open && next === null && left(state.list) > 0) {
      readList();
    } else {
      wrote();
    }
  }, "lose");
  const send = /* @__PURE__ */ __name(async (id) => {
    await Promise.resolve();
    const { turn, quiet } = unsent.get(id);
    unsent.delete(id);
    const counts = /* @__PURE__ */ __name(() => here && last.get(id) === turn, "counts");
    try {
      const answer = await getTemplate(id, placeOf(state.list.asked.scope));
      if (!answer.found) {
        if (counts()) {
          lose(id, !quiet);
        }
        return { kind: "gone" };
      }
      if (counts()) {
        commit({ type: "rowread", detail: answer });
        commit({ type: "opened", serial: turn, detail: answer });
      }
      return { kind: "read", detail: answer };
    } catch (error) {
      if (counts()) {
        commit({ type: "missed", serial: turn });
        reportRefusal(error);
      }
      return { kind: "lost" };
    }
  }, "send");
  const request = /* @__PURE__ */ __name((id, quiet) => {
    const waiting = unsent.get(id);
    if (waiting) {
      waiting.quiet = waiting.quiet && quiet;
      return waiting;
    }
    const reading = { turn: ++readings, quiet, answer: track("plan", send(id)) };
    last.set(id, reading.turn);
    unsent.set(id, reading);
    return reading;
  }, "request");
  const read = /* @__PURE__ */ __name((id, quiet) => {
    const { turn, answer } = request(id, quiet);
    commit({ type: "opening", id, serial: turn });
    return answer;
  }, "read");
  const readTemplate = /* @__PURE__ */ __name((id, acted = false) => id === state.detail.id ? read(id, false) : request(id, !acted).answer, "readTemplate");
  const save = /* @__PURE__ */ __name((choice) => {
    load("local_dimensions/central/preferences").then((preferences) => preferences.saveDisplay(choice)).catch(notifyError);
  }, "save");
  const choose = /* @__PURE__ */ __name((change) => {
    commit({ type: "chose" });
    askFor(change);
  }, "choose");
  const filters = /* @__PURE__ */ __name(() => (wanted ?? state.list.asked).has, "filters");
  return {
    /**
     * The store as of this moment.
     *
     * @returns {object} It.
     */
    now: /* @__PURE__ */ __name(() => state, "now"),
    /**
     * Choose a template. The one that is open already is not read again: the panel goes back to it.
     *
     * @param {number} id The template.
     * @returns {void}
     */
    select: /* @__PURE__ */ __name((id) => {
      commit({ type: "chose" });
      commit({ type: "described", competency: null });
      if (id !== state.detail.id || state.detail.status === "failed") {
        read(id, false).catch(notifyError);
      }
    }, "select"),
    /**
     * Choose a competency of the open template.
     *
     * @param {number|null} competency It, null for the template itself.
     * @returns {void}
     */
    describe: /* @__PURE__ */ __name((competency) => {
      commit({ type: "chose" });
      commit({ type: "described", competency });
    }, "describe"),
    /**
     * Go to another place: once its list has come.
     *
     * @param {object} scope The place.
     * @returns {void}
     */
    goTo: /* @__PURE__ */ __name((scope) => choose({ scope }), "goTo"),
    /**
     * List only the templates that hold a competency too.
     *
     * @param {object} competency It.
     * @returns {void}
     */
    filterBy: /* @__PURE__ */ __name((competency) => choose({
      has: [...filters().filter(({ id }) => id !== competency.id), competency].slice(-FILTERS_MAX)
    }), "filterBy"),
    /**
     * List those that do not hold a competency too.
     *
     * @param {number} competency It.
     * @returns {void}
     */
    unfilter: /* @__PURE__ */ __name((competency) => choose({ has: filters().filter(({ id }) => id !== competency) }), "unfilter"),
    /**
     * List the hidden templates, or leave them out, and keep the choice.
     *
     * @param {boolean} on Whether they are listed.
     * @returns {void}
     */
    showHidden: /* @__PURE__ */ __name((on) => {
      choose({ withhidden: on });
      save({ plansshowdisabled: on });
    }, "showHidden"),
    /**
     * Put the list in another order, and keep the choice.
     *
     * @param {string} sort The order.
     * @returns {void}
     */
    sortBy: /* @__PURE__ */ __name((sort) => {
      choose({ sort });
      save({ plans: { sort } });
    }, "sortBy"),
    /**
     * Bring the next page. When the list is not the one it was, its rows are read again with those that were asked for.
     *
     * @returns {void}
     */
    more: /* @__PURE__ */ __name(() => {
      const { list } = state;
      if (onway || left(list) === 0) {
        return;
      }
      const turn = ++asks;
      onway = true;
      rows = list.rows.length + PAGE;
      commit({ type: "liststatus", status: "more" });
      track("plans", page(list.asked, list.currentid, nextFrom(list), PAGE)).then((answer) => {
        if (turn !== asks) {
          return null;
        }
        onway = false;
        const longer = grow(state.list, answer);
        if (longer) {
          rows = PAGE;
          commit({ type: "listed", list: longer });
        } else {
          readList();
        }
        return null;
      }, (error) => {
        if (turn === asks) {
          onway = false;
          commit({ type: "liststatus", status: "morefailed" });
          reportRefusal(error);
        }
        return null;
      }).catch(notifyError);
    }, "more"),
    again: readList,
    /**
     * Read the open template again.
     *
     * @returns {void}
     */
    retry: /* @__PURE__ */ __name(() => {
      if (state.detail.id !== NONE) {
        read(state.detail.id, false).catch(notifyError);
      }
    }, "retry"),
    /**
     * Read all that is drawn again.
     *
     * @returns {void}
     */
    refresh: /* @__PURE__ */ __name(() => {
      readList();
      if (state.detail.id !== NONE) {
        read(state.detail.id, false).catch(notifyError);
      }
    }, "refresh"),
    /**
     * Note the number of choices so far, and where the focus is.
     *
     * @returns {number} The number.
     */
    token: /* @__PURE__ */ __name(() => {
      origin = { token: state.serial, had: document.activeElement };
      return state.serial;
    }, "token"),
    /**
     * Where the focus was as a token was given.
     *
     * @param {number} token The token.
     * @returns {Element|null} It, null when that is not known.
     */
    askedAt: /* @__PURE__ */ __name((token) => origin.token === token ? origin.had : null, "askedAt"),
    readList,
    readTemplate,
    wrote,
    /**
     * Wait until no list is on its way.
     *
     * @returns {Promise<void>}
     */
    listed: /* @__PURE__ */ __name(async () => {
      let seen = null;
      while (seen !== asking) {
        seen = asking;
        await seen;
      }
    }, "listed"),
    /**
     * Take a template that was deleted out of the store.
     *
     * @param {number} id The template.
     * @returns {void}
     */
    remove: /* @__PURE__ */ __name((id) => {
      last.delete(id);
      lose(id, false);
      readList();
    }, "remove"),
    /**
     * Take a template that was just made.
     *
     * @param {number} id The template.
     * @param {number} token The number of choices as it was asked for.
     * @param {boolean} filtered Whether the list's filter stays.
     * @returns {Promise} Resolves with whether it is the open one, and what became of its reading.
     */
    arrive: /* @__PURE__ */ __name(async (id, token, filtered) => {
      const chosen = token === state.serial;
      const reading = chosen ? read(id, false) : readTemplate(id);
      old = true;
      askFor(chosen && !filtered ? { has: [] } : {});
      return { chosen, outcome: await reading };
    }, "arrive"),
    change: commit,
    /**
     * The lane of the writes of a template.
     *
     * @param {number} id The template.
     * @returns {object} The lane.
     */
    laneOf: /* @__PURE__ */ __name((id) => {
      const lane = lanes.get(id) ?? createLane();
      lanes.set(id, lane);
      return lane;
    }, "laneOf"),
    /**
     * Begin: say what the address did not find, and ask for what did not come with the page.
     *
     * @returns {void}
     */
    begin: /* @__PURE__ */ __name(() => {
      here = true;
      const { start, linkgone, notice, labels } = at();
      if (linkgone) {
        notice.tell({ text: labels.hubplans_linkgone });
        at().onKept?.(state);
      }
      if (!start.page) {
        askFor({});
      } else if (state.detail.id === NONE && firstOf(state.list) !== NONE) {
        read(firstOf(state.list), true).catch(notifyError);
      }
    }, "begin"),
    /**
     * End: nobody is there for what is on its way.
     *
     * @returns {void}
     */
    leave: /* @__PURE__ */ __name(() => {
      here = false;
      asks++;
      lanes.forEach((lane) => lane.empty());
    }, "leave")
  };
}, "createPlans");
const usePlans = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  const [state, setState] = useState(() => begun(host.start));
  const plans = useMemo(() => createPlans(() => latest.current, setState), []);
  useEffect(() => {
    plans.begin();
    return plans.leave;
  }, [plans]);
  return useMemo(() => ({ ...plans, state }), [plans, state]);
}, "usePlans");
export {
  usePlans
};
//# sourceMappingURL=useplans.dev.js.map
