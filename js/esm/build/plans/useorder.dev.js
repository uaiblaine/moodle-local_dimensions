var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What changes the competencies of the open template: their order, a removal, and the undo of either and of an adding, which is
 * useadding.ts's.
 *
 * Every way to order is one, place(): a drop, the arrows, the menu and the window each say between which two, by the order that is
 * drawn. What is asked for is drawn at once, over what was read (store.ts `ordering`), and written in the template's lane. What is
 * shown in the end is the order the server answered; the template is read again only where that names others than are known here,
 * or where a reading may be older than the write.
 *
 * Somebody who walks a competency down by a held key asks for a place at each repeat. While one is written only the last place
 * asked for the same competency waits; all of them are one thing done, told once, and undone as one. A colleague's change is never
 * written over: a place is its neighbours, and an undo is refused over another order than the write left.
 *
 * What nobody answered may be done or not: that is said until the template was read, and then what it has.
 *
 * @module     local_dimensions/plans/useorder
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useMemo, useRef } from "react";
import { notifyError } from "../hubv2/amd";
import { isMac, spokenShortcut } from "../hubv2/commands";
import { isRefusal } from "../hubv2/moves";
import { track } from "../hubv2/pending";
import { fill, fillCount, fillObject } from "../hubv2/strings";
import { MOST } from "./addlists";
import { isAt, spotAt } from "./order";
import { placeCompetency, putBackCompetency, removeCompetencies } from "./repository";
import { drawnDetail } from "./store";
const LONG = 1e3;
const GONE = "template_gone";
const offerOf = /* @__PURE__ */ __name((labels, undo) => ({ undo, more: fill(labels.hubv2_undo_key, spokenShortcut({ key: "Z", mod: true }, isMac())) }), "offerOf");
const createOrder = /* @__PURE__ */ __name((at) => {
  let serials = 0;
  const tails = /* @__PURE__ */ new Map();
  let running = 0;
  let timer = 0;
  const open = /* @__PURE__ */ __name(() => {
    const drawn = drawnDetail(at().plans.now());
    return drawn && !drawn.waiting ? drawn.detail : null;
  }, "open");
  const isOpen = /* @__PURE__ */ __name((templateid) => at().plans.now().detail.id === templateid, "isOpen");
  const backTo = /* @__PURE__ */ __name(({ templateid, id }) => () => at().back(isOpen(templateid) ? id : null), "backTo");
  const tell = /* @__PURE__ */ __name((of, telling) => at().notice.tell({ ...telling, back: backTo(of) }), "tell");
  const offer = /* @__PURE__ */ __name((undo) => offerOf(at().labels, undo), "offer");
  const jobOf = /* @__PURE__ */ __name((of, move2 = null) => ({ of, serial: ++serials, turn: at().notice.end(), sent: false, passed: false, told: null, move: move2 }), "jobOf");
  const lay = /* @__PURE__ */ __name(({ of: { templateid, id }, serial }, change) => at().plans.change({ type: "lays", id: templateid, laid: { serial, id, ...change } }), "lay");
  const settle = /* @__PURE__ */ __name(({ of, serial }, order) => at().plans.change({ type: "ordered", id: of.templateid, serial, order }), "settle");
  const complete = /* @__PURE__ */ __name((templateid, before, count) => {
    const { plans } = at();
    const { detail } = plans.now();
    if (detail.id === templateid && (detail.status === "reading" || detail.serial !== before || detail.detail?.competencies.length !== count)) {
      plans.readTemplate(templateid).catch(notifyError);
    }
  }, "complete");
  const refused = /* @__PURE__ */ __name(async (job, error) => {
    settle(job, null);
    if (job.move) {
      job.move.burst.over = true;
    }
    if (error.errorcode !== GONE) {
      notifyError(error);
    }
    await at().plans.readTemplate(job.of.templateid, true);
  }, "refused");
  const unanswered = /* @__PURE__ */ __name(async (job, { unknown, found }) => {
    if (job.move) {
      job.move.burst.doubt = true;
    }
    if (job.passed) {
      settle(job, null);
      return;
    }
    job.told = tell(job.of, { text: unknown, failed: true });
    const outcome = await at().plans.readTemplate(job.of.templateid, true);
    settle(job, null);
    if (outcome.kind === "lost" || job.passed) {
      return;
    }
    at().notice.forget(job.told);
    if (outcome.kind === "read" && at().notice.isLast(job.turn)) {
      tell(job.of, found(outcome.detail.competencies.map(({ id }) => id)));
    }
  }, "unanswered");
  const say = /* @__PURE__ */ __name(() => at().notice.wait(at().labels.hubv2_links_saving), "say");
  const write = /* @__PURE__ */ __name((job, task) => {
    const { plans, hold = /* @__PURE__ */ __name((one) => one, "hold") } = at();
    const { templateid } = job.of;
    const go = /* @__PURE__ */ __name(async (live) => {
      if (!live() || job.move?.burst.over) {
        settle(job, null);
        return;
      }
      job.sent = true;
      const before = plans.now().detail.serial;
      const end = await task.send().then((answer) => ({ answer }), (error) => ({ error }));
      if ("answer" in end) {
        settle(job, end.answer.order);
        complete(templateid, before, end.answer.order.length);
        task.landed(end.answer);
      } else if (isRefusal(end.error)) {
        await refused(job, end.error);
      } else {
        await unanswered(job, task);
      }
    }, "go");
    tails.set(templateid, job);
    if (running++ === 0) {
      timer = window.setTimeout(say, LONG);
    }
    hold(track("planorder", plans.laneOf(templateid).run(go, templateid))).catch(notifyError).finally(() => {
      if (tails.get(templateid) === job) {
        tails.delete(templateid);
      }
      if (--running === 0) {
        window.clearTimeout(timer);
        at().notice.waited();
      }
    });
  }, "write");
  const move = /* @__PURE__ */ __name((of, spot, expected = null) => {
    const { labels, stop } = at();
    const tail = tails.get(of.templateid);
    const same = tail?.move && tail.of.id === of.id && !tail.move.expected && !expected && !tail.move.burst.over ? tail : null;
    if (same?.move && !same.sent) {
      same.turn = at().notice.end();
      same.move.spot = spot;
      lay(same, { does: "place", ...spot });
      stop.follow(of.id);
      return;
    }
    const ids = isOpen(of.templateid) ? open()?.competencies.map(({ id }) => id) ?? [] : [];
    const burst = same?.move?.burst ?? { origin: spotAt(ids, of.id, ids.indexOf(of.id)), placed: false, doubt: false, over: false };
    if (same) {
      same.passed = true;
    }
    const plan = { spot, burst, expected };
    const job = jobOf(of, plan);
    lay(job, { does: "place", ...spot });
    if (isOpen(of.templateid)) {
      stop.follow(of.id);
    }
    const where = /* @__PURE__ */ __name((order, own) => {
      const { origin } = burst;
      const text = fillObject(
        labels.hubplans_moved,
        { name: of.name, at: String(order.indexOf(of.id) + 1), of: String(order.length) }
      );
      return own && !expected && origin && !isAt(order, of.id, origin) ? { text, ...offer(() => move(of, origin, order)) } : { text };
    }, "where");
    write(job, {
      /**
       * Send it.
       *
       * @returns {Promise} Resolves with the answer.
       */
      send: /* @__PURE__ */ __name(() => placeCompetency(of.templateid, of.id, plan.spot, expected ?? []), "send"),
      unknown: fill(labels.hubplans_move_unknown, of.name),
      /**
       * Say where it is, or that it is not there.
       *
       * @param {Array} order The competencies there are.
       * @returns {object} What is told.
       */
      found: /* @__PURE__ */ __name((order) => order.includes(of.id) ? where(order, false) : { text: fill(labels.hubplans_notin, of.name) }, "found"),
      /**
       * Tell what became of it.
       *
       * @param {object} answer The answer.
       * @returns {void}
       */
      landed: /* @__PURE__ */ __name(({ status, order }) => {
        const { notice, plans } = at();
        burst.placed = burst.placed || status === "placed";
        if (same?.told) {
          notice.forget(same.told);
        }
        if (burst.doubt) {
          plans.readTemplate(of.templateid).catch(notifyError);
        }
        if (status === "gone") {
          burst.over = true;
          plans.wrote();
          tell(of, { text: fill(labels.hubplans_notin, of.name) });
        } else if (job.passed) {
        } else if (status === "changed" && !burst.placed) {
          tell(of, { text: fill(labels.hubplans_move_changed, of.name), failed: true });
        } else if ((burst.placed || expected) && notice.isLast(job.turn)) {
          tell(of, where(order, true));
        }
      }, "landed")
    });
  }, "move");
  const leftWords = /* @__PURE__ */ __name((name, active) => {
    const { labels } = at();
    if (active === 0) {
      return fill(labels.hubplans_removed, name);
    }
    return active === 1 ? fill(labels.hubplans_removed_plans_one, name) : fillObject(labels.hubplans_removed_plans, { name, count: String(active) });
  }, "leftWords");
  const putBack = /* @__PURE__ */ __name((of, competency, was) => {
    const { labels, stop } = at();
    const spot = { after: was.afterid, before: was.beforeid };
    const job = jobOf(of);
    const had = document.activeElement;
    lay(job, { does: "put", competency, ...spot });
    if (isOpen(of.templateid)) {
      stop.bring(of.id, had);
    }
    const isback = { text: fill(labels.hubplans_isback, of.name) };
    const isout = { text: fill(labels.hubplans_removed, of.name) };
    write(job, {
      /**
       * Send it.
       *
       * @returns {Promise} Resolves with the answer.
       */
      send: /* @__PURE__ */ __name(() => putBackCompetency(of.templateid, of.id, spot), "send"),
      unknown: fill(labels.hubplans_putback_unknown, of.name),
      /**
       * Say where it is, or that it is not there.
       *
       * @param {Array} order The competencies there are.
       * @returns {object} What is told.
       */
      found: /* @__PURE__ */ __name((order) => order.includes(of.id) ? isback : isout, "found"),
      /**
       * Tell what became of it.
       *
       * @param {object} answer The answer.
       * @returns {void}
       */
      landed: /* @__PURE__ */ __name(({ results: [{ status }], order }) => {
        at().plans.wrote();
        if (status === "hidden" || status === "gone") {
          tell(of, { text: `${isout.text} ${labels.hubplans_remove_forgood}`, failed: true });
        } else if (at().notice.isLast(job.turn)) {
          tell(of, status === "added" && isAt(order, of.id, spot) ? { text: fill(labels.hubplans_putback, of.name) } : isback);
        }
      }, "landed")
    });
  }, "putBack");
  const takeOut = /* @__PURE__ */ __name(({ template, counts: { active } }, competency) => {
    const { labels } = at();
    const of = { templateid: template.id, id: competency.id, name: competency.shortname };
    const job = jobOf(of);
    lay(job, { does: "remove" });
    write(job, {
      /**
       * Send it.
       *
       * @returns {Promise} Resolves with the answer.
       */
      send: /* @__PURE__ */ __name(() => removeCompetencies(of.templateid, [of.id]), "send"),
      unknown: fill(labels.hubplans_remove_unknown, of.name),
      /**
       * Say where it is, or that it is not there.
       *
       * @param {Array} order The competencies there are.
       * @returns {object} What is told.
       */
      found: /* @__PURE__ */ __name((order) => ({ text: order.includes(of.id) ? fill(labels.hubplans_stillin, of.name) : leftWords(of.name, active) }), "found"),
      /**
       * Tell what became of it.
       *
       * @param {object} answer The answer.
       * @returns {void}
       */
      landed: /* @__PURE__ */ __name(({ removed: [was] }) => {
        at().plans.wrote();
        if (!was) {
          tell(of, { text: fill(labels.hubplans_notin, of.name) });
        } else if (at().notice.isLast(job.turn)) {
          tell(of, {
            text: leftWords(of.name, active),
            ...competency.canputback ? offer(() => putBack(of, competency, was)) : {}
          });
        }
      }, "landed")
    });
  }, "takeOut");
  const takeBack = /* @__PURE__ */ __name((templateid, ids) => {
    const { labels } = at();
    const of = { templateid, id: ids[0], name: "" };
    const job = jobOf(of);
    lay(job, { does: "remove", others: ids.slice(1) });
    const found = /* @__PURE__ */ __name((order) => {
      const left = ids.filter((id) => order.includes(id)).length;
      return { text: left > 0 ? fillCount(labels, "hubplans_addundone_stillin", left) : fillCount(labels, "hubplans_addundone", ids.length) };
    }, "found");
    write(job, {
      /**
       * Send it.
       *
       * @returns {Promise} Resolves with the last answer.
       */
      send: /* @__PURE__ */ __name(async () => {
        let answer = await removeCompetencies(templateid, ids.slice(0, MOST));
        for (let from = MOST; from < ids.length; from += MOST) {
          answer = await removeCompetencies(templateid, ids.slice(from, from + MOST));
        }
        return answer;
      }, "send"),
      unknown: fillCount(labels, "hubplans_addundone_unknown", ids.length),
      found,
      /**
       * Tell what became of it.
       *
       * @param {object} answer The answer.
       * @returns {void}
       */
      landed: /* @__PURE__ */ __name(({ order }) => {
        at().plans.wrote();
        if (at().notice.isLast(job.turn)) {
          tell(of, found(order));
        }
      }, "landed")
    });
  }, "takeBack");
  const find = /* @__PURE__ */ __name((id) => {
    const detail = open();
    const competency = detail?.competencies.find((one) => one.id === id);
    return detail && competency ? { detail, competency } : null;
  }, "find");
  const place = /* @__PURE__ */ __name((id, spot) => {
    const found = find(id);
    if (found) {
      move({ templateid: found.detail.template.id, id, name: found.competency.shortname }, spot);
    }
  }, "place");
  return {
    place,
    takeBack,
    /**
     * Move one up or down by a place; with nowhere to go, nothing.
     *
     * @param {number} id The competency.
     * @param {number} by Which way.
     * @returns {void}
     */
    step: /* @__PURE__ */ __name((id, by) => {
      const ids = open()?.competencies.map((one) => one.id) ?? [];
      const spot = spotAt(ids, id, ids.indexOf(id) + by);
      if (spot) {
        place(id, spot);
      }
    }, "step"),
    /**
     * Take one out, and ask first when it could not be put back.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    remove: /* @__PURE__ */ __name((id) => {
      const { labels, ask } = at();
      const found = find(id);
      if (!found) {
        return;
      }
      const { detail, competency } = found;
      if (competency.canputback) {
        takeOut(detail, competency);
        return;
      }
      ask({
        title: labels.central_removecompetency,
        danger: true,
        yes: labels["core:remove"],
        body: `${fill(labels.central_removecompetency_confirm, competency.shortname)} ${labels.hubplans_remove_forgood}`
      }).then((yes) => {
        const still = find(id);
        if (yes && still?.detail.template.id === detail.template.id) {
          takeOut(still.detail, still.competency);
        }
        return null;
      }).catch(notifyError);
    }, "remove")
  };
}, "createOrder");
const useOrder = /* @__PURE__ */ __name((host) => {
  const latest = useRef(host);
  latest.current = host;
  return useMemo(() => createOrder(() => latest.current), []);
}, "useOrder");
export {
  LONG,
  offerOf,
  useOrder
};
//# sourceMappingURL=useorder.dev.js.map
