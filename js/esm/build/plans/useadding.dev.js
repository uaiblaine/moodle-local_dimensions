var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The window "Add competencies to …" on the Learning plans tab (AddWindow.tsx): what it asks of this tab, and what is done and
 * told once it ended.
 *
 * What it adds is written in the template's own lane, after what was asked before, and ends the offer to undo the last thing done.
 * All it added is one thing done, told once: as the window goes, with an Undo that takes those out and no other, or in a message
 * of its own when the answer comes after somebody left it. What nobody knows is said until the template was read, and then what
 * that has; whose doing it was nobody knows either, so nothing offers to undo it.
 *
 * The template may be another than the open one: it stays as it was, and nobody is taken to it.
 *
 * @module     local_dimensions/plans/useadding
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { notifyError } from "../hubv2/amd";
import { track } from "../hubv2/pending";
import { endWords } from "./addlists";
import { addCompetencies, browseCompetencies, listStructures, searchCompetencies } from "./repository";
import { NONE, drawnDetail } from "./store";
import { offerOf } from "./useorder";
const GONE = "template_gone";
const UNLAID = 0;
const NOTHING = { results: [], order: [] };
const structuresTab = /* @__PURE__ */ __name(() => document.querySelector('.dynamictabs [role="tab"][aria-controls="structure"]:not(.disabled)'), "structuresTab");
const goTo = /* @__PURE__ */ __name((tab) => {
  tab?.click();
  tab?.focus();
}, "goTo");
const createWays = /* @__PURE__ */ __name((at, id, window) => {
  let turn = 0;
  let asked = [];
  let gone = false;
  const read = /* @__PURE__ */ __name(async () => {
    const outcome = await at().plans.readTemplate(id, true);
    if (outcome.kind === "read") {
      window.read(outcome.detail);
    } else if (outcome.kind === "gone") {
      gone = true;
      window.shut();
    }
    return outcome;
  }, "read");
  const add = /* @__PURE__ */ __name(async (ids) => {
    const { plans, notice } = at();
    turn = notice.end();
    asked = ids;
    try {
      const answer = await plans.laneOf(id).run(() => addCompetencies(id, ids), id);
      gone = gone || answer === null;
      return answer ?? NOTHING;
    } catch (error) {
      if (error.errorcode === GONE && (await read()).kind === "gone") {
        return NOTHING;
      }
      throw error;
    }
  }, "add");
  const current = /* @__PURE__ */ __name(async () => {
    const outcome = await read();
    if (outcome.kind === "lost") {
      return null;
    }
    return outcome.kind === "read" ? outcome.detail.competencies.map((one) => one.id) : [];
  }, "current");
  const finish = /* @__PURE__ */ __name(async (end, arrive) => {
    const { labels, plans, notice, back } = at();
    if (gone) {
      return;
    }
    const { added, found, not, unknown } = end;
    const came = [...added, ...found];
    const goBack = /* @__PURE__ */ __name(() => back(plans.now().detail.id === id ? came[0] ?? null : null), "goBack");
    plans.wrote();
    if (end.order) {
      plans.change({ type: "ordered", id, serial: UNLAID, order: end.order });
    }
    const islast = notice.isLast(turn);
    let told = null;
    if (islast || unknown || not > 0) {
      told = notice.tell({
        text: endWords(labels, end),
        failed: unknown || came.length === 0,
        back: goBack,
        // Of what was only found there nothing says who added it.
        ...islast && !unknown && added.length > 0 && found.length === 0 ? offerOf(labels, () => at().order.takeBack(id, added)) : {}
      });
    }
    const outcome = await read();
    if (outcome.kind !== "read") {
      return;
    }
    if (unknown && told !== null) {
      const there = outcome.detail.competencies.map((one) => one.id);
      const now = asked.filter((one) => there.includes(one));
      notice.forget(told);
      if (notice.isLast(turn)) {
        const known = { ...end, found: [...found, ...now], not: asked.length - now.length, unknown: false };
        notice.tell({ text: endWords(labels, known), back: goBack });
      }
    }
    if (came.length > 0 && plans.now().detail.id === id) {
      arrive?.(came[0]);
    }
  }, "finish");
  return {
    requests: {
      structures: listStructures,
      browse: browseCompetencies,
      search: searchCompetencies,
      /**
       * Add them, which holds a drawing of the tab back.
       *
       * @param {number} templateid The template.
       * @param {Array} ids They.
       * @returns {Promise} Resolves with the answer.
       */
      add: /* @__PURE__ */ __name((templateid, ids) => at().hold(add(ids)), "add"),
      /**
       * Read what it has.
       *
       * @returns {Promise} Resolves with the ids, null when that is not known.
       */
      current: /* @__PURE__ */ __name(() => at().hold(current()), "current")
    },
    /**
     * Take the window away, and tell what it did.
     *
     * @param {object|null} end How it ended, null for nothing to tell.
     * @returns {void}
     */
    onClose: /* @__PURE__ */ __name((end) => window.shut(end === null ? void 0 : () => {
      const had = document.activeElement;
      at().hold(track("planadded", finish(end, (first) => at().stop.bring(first, had)))).catch(notifyError);
    }), "onClose"),
    /**
     * Have the page under the window show what was added.
     *
     * @returns {void}
     */
    onChanged: /* @__PURE__ */ __name(() => {
      if (!gone) {
        track("planadded", read()).catch(notifyError);
      }
    }, "onChanged"),
    /**
     * Tell what became of a request somebody did not wait for.
     *
     * @param {object} end How it ended.
     * @returns {void}
     */
    onLate: /* @__PURE__ */ __name((end) => {
      at().hold(track("planadded", finish(end, null))).catch(notifyError);
    }, "onLate")
  };
}, "createWays");
const useAdding = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  const [opening, setOpening] = useState(null);
  const now = useRef(null);
  const serials = useRef(0);
  const after = useRef(void 0);
  const ways = useMemo(() => {
    const put = /* @__PURE__ */ __name((next) => {
      now.current = next;
      setOpening(next);
    }, "put");
    return {
      put,
      /**
       * Whether the window is open.
       *
       * @returns {boolean} Whether it is.
       */
      open: /* @__PURE__ */ __name(() => now.current !== null, "open"),
      /**
       * Open it for a template.
       *
       * @param {object} detail The template as it was read.
       * @returns {void}
       */
      show: /* @__PURE__ */ __name((detail2) => put({ serial: ++serials.current, detail: detail2 }), "show")
    };
  }, []);
  const serial = opening?.serial ?? null;
  const id = opening?.detail.template.id ?? NONE;
  const given = useMemo(() => createWays(() => latest.current, id, {
    /**
     * Take the window away, once.
     *
     * @param {Function} then What is done once it is off the page.
     * @returns {void}
     */
    shut: /* @__PURE__ */ __name((then) => {
      if (now.current?.serial === serial) {
        after.current = then;
        ways.put(null);
      }
    }, "shut"),
    /**
     * Take what was read of its template.
     *
     * @param {object} detail The template.
     * @returns {void}
     */
    read: /* @__PURE__ */ __name((detail2) => {
      if (now.current?.serial === serial) {
        ways.put({ ...now.current, detail: detail2 });
      }
    }, "read")
  }), [serial, id, ways]);
  useEffect(() => {
    if (serial === null) {
      const then = after.current;
      after.current = void 0;
      then?.();
    }
  }, [serial]);
  const drawn = drawnDetail(host.plans.state)?.detail;
  const detail = drawn?.template.id === id ? drawn : opening?.detail;
  if (serial === null || !detail) {
    return { layer: null, open: ways.open, show: ways.show };
  }
  const tab = structuresTab();
  const leave = /* @__PURE__ */ __name(() => {
    after.current = goTo.bind(null, tab);
    ways.put(null);
  }, "leave");
  return {
    layer: { serial, given: {
      ...given,
      onStructures: tab ? leave : void 0,
      template: { id, name: detail.template.shortname, competencies: detail.competencies, activeplans: detail.counts.active }
    } },
    open: ways.open,
    show: ways.show
  };
}, "useAdding");
export {
  useAdding
};
//# sourceMappingURL=useadding.dev.js.map
