var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The competencies of the open template whose courses are shown under them, and those courses.
 *
 * The number of a row came with the template and its courses are read as it is opened, by the same rule (competency_usage). One
 * that is another by then is put in the row; and courses read before the number changed are read again, so the two are never told
 * apart for long. So is what the panel and the window of the uses read: the last answer has the word, wherever it was asked.
 *
 * What was read is kept while the template stays open, until forget(): the person asked for all of it anew, or something was
 * linked. What is open then is read again under what it shows.
 *
 * @module     local_dimensions/plans/usecourses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { notifyError } from "../hubv2/amd";
import { track } from "../hubv2/pending";
import { COURSES_MOST, NO_COURSES, coursesIn } from "./courses";
import { readUsage } from "./repository";
import { NONE, drawnDetail } from "./store";
const createCourses = /* @__PURE__ */ __name((at, draw) => {
  let kept = { of: NONE, opened: [], lists: {} };
  let asks = 0;
  const last = /* @__PURE__ */ new Map();
  const put = /* @__PURE__ */ __name((change) => {
    kept = { ...kept, ...change };
    draw(kept);
  }, "put");
  const countOf = /* @__PURE__ */ __name((competency) => drawnDetail(at().plans.now())?.detail.competencies.find(({ id }) => id === competency)?.coursecount ?? null, "countOf");
  const drop = /* @__PURE__ */ __name((gone) => {
    gone.forEach((id) => last.delete(id));
    put({
      opened: kept.opened.filter((id) => !gone.includes(id)),
      lists: Object.fromEntries(Object.entries(kept.lists).filter(([id]) => !gone.includes(Number(id))))
    });
  }, "drop");
  const take = /* @__PURE__ */ __name((competency, count) => {
    const now = countOf(competency);
    if (now !== null && now !== count) {
      at().plans.change({ type: "counted", id: at().plans.now().detail.id, competency, count });
    }
  }, "take");
  const read = /* @__PURE__ */ __name(async (competency) => {
    const turn = ++asks;
    const { of, lists: { [competency]: list = NO_COURSES } } = kept;
    const before = countOf(competency);
    last.set(competency, turn);
    put({ lists: { ...kept.lists, [competency]: { ...list, status: list.status === "failed" ? "again" : "reading" } } });
    const [answer] = await track(
      "plancourses",
      readUsage([{ competencyid: competency, kind: "courses", limitnum: COURSES_MOST }])
    );
    if (last.get(competency) !== turn) {
      return;
    }
    const { plans, uses, labels, say } = at();
    const told = answer?.summary.courses;
    if (!answer || !told) {
      put({ lists: { ...kept.lists, [competency]: { ...list, status: "failed" } } });
      say(labels.hubplans_courses_failed);
      return;
    }
    const detail = drawnDetail(plans.now())?.detail;
    if (told.access !== detail?.courseaccess) {
      drop([competency]);
      await plans.readTemplate(of);
      return;
    }
    const now = countOf(competency);
    if (now !== before && now !== told.total) {
      await read(competency);
      return;
    }
    put({ lists: { ...kept.lists, [competency]: {
      status: "ready",
      rows: coursesIn(answer, window.location.origin),
      total: told.total
    } } });
    take(competency, told.total);
    if (uses.state.competencyid === competency) {
      uses.confirm("courses", { total: told.total, partial: false });
    }
  }, "read");
  const readAll = /* @__PURE__ */ __name((some) => some.forEach((id) => {
    read(id).catch(notifyError);
  }), "readAll");
  return {
    take,
    /**
     * Open a competency, or close it.
     *
     * @param {number} competency The competency.
     * @param {boolean} open Which.
     * @returns {void}
     */
    toggle: /* @__PURE__ */ __name((competency, open = !kept.opened.includes(competency)) => {
      if (!open) {
        put({ opened: kept.opened.filter((id) => id !== competency) });
        return;
      }
      put({ opened: [...kept.opened.filter((id) => id !== competency), competency] });
      if (!kept.lists[competency] || kept.lists[competency].status === "failed") {
        readAll([competency]);
      }
    }, "toggle"),
    /**
     * Ask again for what was lost.
     *
     * @param {number} competency The competency.
     * @returns {void}
     */
    retry: /* @__PURE__ */ __name((competency) => {
      if (kept.lists[competency]?.status === "failed") {
        readAll([competency]);
      }
    }, "retry"),
    /**
     * Let go of what was read, and read what is open again.
     *
     * @returns {void}
     */
    forget: /* @__PURE__ */ __name(() => {
      drop(Object.keys(kept.lists).map(Number).filter((id) => !kept.opened.includes(id)));
      readAll(kept.opened);
    }, "forget"),
    /**
     * Let go of what is no longer true by the template that is drawn.
     *
     * @returns {void}
     */
    compare: /* @__PURE__ */ __name(() => {
      const of = drawnDetail(at().plans.now())?.detail.template.id ?? NONE;
      if (of !== kept.of) {
        last.clear();
        put({ of, opened: [], lists: {} });
        return;
      }
      const asked = Object.entries(kept.lists).map(([id, list]) => ({ id: Number(id), list, count: countOf(Number(id)) }));
      const none = asked.filter(({ count }) => count === null || count === 0).map(({ id }) => id);
      if (none.length > 0) {
        drop(none);
      }
      const old = asked.filter(({ id, list, count }) => !none.includes(id) && list.status === "ready" && list.total !== count).map(({ id }) => id);
      if (old.length > 0) {
        drop(old.filter((id) => !kept.opened.includes(id)));
        readAll(old.filter((id) => kept.opened.includes(id)));
      }
    }, "compare")
  };
}, "createCourses");
const useCourses = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  const [{ opened, lists }, setKept] = useState({ of: NONE, opened: [], lists: {} });
  const ways = useMemo(() => createCourses(() => latest.current, setKept), []);
  const { plans: { state: { detail: { detail }, ordering } }, uses: { state: { competencyid, cells } } } = host;
  const { take, compare } = ways;
  useEffect(() => compare(), [detail, ordering, compare]);
  const list = cells.courses?.status === "ready" ? cells.courses.list : null;
  useEffect(() => {
    if (competencyid !== null && list) {
      take(competencyid, list.total);
    }
  }, [list]);
  return useMemo(() => ({ opened, lists, ...ways }), [opened, lists, ways]);
}, "useCourses");
export {
  useCourses
};
//# sourceMappingURL=usecourses.dev.js.map
