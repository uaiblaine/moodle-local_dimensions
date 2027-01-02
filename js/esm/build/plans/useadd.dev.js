var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the window that adds competencies to a template has picked, and the one request that adds them.
 *
 * The picks outlive the list they were made in: another text or another structure takes none of them away, and the window lists
 * them. They are not changed while a request is out, or the answer would be about others.
 *
 * Each ending has its answer here. Some refused: the window stays, with a reason for each. Refused whole: it stays with what was
 * picked, and says why. No answer: the template is read, and those that are there by then were added; when that reading is lost
 * too nobody knows, and it can be read again. An answer that comes after the window was left is handed to the page.
 *
 * @module     local_dimensions/plans/useadd
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { notifyError } from "../hubv2/amd";
import { isRefusal, reasonOf } from "../hubv2/moves";
import { NONE, extend, pickLevel, release, toggle } from "../hubv2/multiselect";
import { track } from "../hubv2/pending";
import { MOST } from "./addlists";
const after = /* @__PURE__ */ __name((picked, pick, order) => {
  if (pick.kind === "range") {
    return extend(picked, order, pick.from, pick.id);
  }
  return pick.kind === "one" ? toggle(picked, pick.id) : pickLevel(picked, order, order.find(({ id }) => id === pick.id)?.key ?? "");
}, "after");
const useAdd = /* @__PURE__ */ __name((host) => {
  const [state, draw] = useState(() => ({
    picked: NONE,
    known: {},
    inside: new Set(host.inside),
    refused: [],
    stand: "idle",
    fault: null,
    told: null
  }));
  const now = useRef(state);
  const latest = useRef(host);
  latest.current = host;
  const done = useRef(
    { added: [], found: [], order: null, left: false }
  );
  const sent = useRef([]);
  const ways = useMemo(() => {
    const put = /* @__PURE__ */ __name((change) => {
      now.current = { ...now.current, ...change };
      draw(now.current);
    }, "put");
    const endOf = /* @__PURE__ */ __name((not, unknown) => ({ added: done.current.added, found: done.current.found, not, unknown, order: done.current.order }), "endOf");
    const has = /* @__PURE__ */ __name((ids) => put({ inside: new Set(ids), picked: release(now.current.picked, ids) }), "has");
    const settle = /* @__PURE__ */ __name(async (added, refused, silent, order, found = []) => {
      const { added: before, found: seen } = done.current;
      done.current = { ...done.current, added: [...before, ...added], found: [...seen, ...found], order };
      const not = refused.length + silent;
      if (!done.current.left) {
        await latest.current.answered();
      }
      if (done.current.left) {
        latest.current.onLate(endOf(not, false));
        return;
      }
      has(order);
      put({
        picked: release(now.current.picked, refused.map(({ id }) => id)),
        refused,
        stand: "idle",
        fault: null,
        told: { added: added.length + found.length, not }
      });
      if (not === 0) {
        latest.current.onDone(endOf(0, false));
      } else {
        latest.current.onChanged(order);
      }
    }, "settle");
    const look = /* @__PURE__ */ __name(async (ids) => {
      const { templateid, requests } = latest.current;
      const order = await requests.current(templateid).catch(() => null);
      if (order) {
        const found = ids.filter((id) => order.includes(id));
        await settle([], [], ids.length - found.length, order, found);
      } else if (done.current.left) {
        latest.current.onLate(endOf(0, true));
      } else {
        put({ stand: "unknown", fault: null, told: null });
      }
    }, "look");
    const carry = /* @__PURE__ */ __name(async (ids) => {
      const { templateid, requests } = latest.current;
      let answer;
      try {
        answer = await requests.add(templateid, ids);
      } catch (error) {
        if (!isRefusal(error)) {
          await look(ids);
          return;
        }
        if (done.current.left) {
          await notifyError(error);
          if (done.current.added.length + done.current.found.length > 0) {
            latest.current.onLate(endOf(0, false));
          }
          return;
        }
        await latest.current.answered();
        put({ stand: "idle", fault: reasonOf(error) });
        return;
      }
      await settle(
        answer.results.filter(({ status }) => status === "added").map(({ id }) => id),
        answer.results.flatMap(({ id, status }) => status === "added" ? [] : [{ id, why: status }]),
        0,
        answer.order
      );
    }, "carry");
    return {
      /**
       * Pick, or let go.
       *
       * @param {object} pick The gesture.
       * @param {Array} order The rows that can be picked.
       * @param {Array} choices What they show.
       * @returns {void}
       */
      pick: /* @__PURE__ */ __name((pick, order, choices) => {
        const { stand, picked, known, refused } = now.current;
        if (stand !== "idle" || !order.some(({ id }) => id === pick.id)) {
          return;
        }
        const next = after(picked, pick, order);
        const fresh = choices.filter(({ id }) => next.ids.includes(id));
        put({
          picked: next,
          known: { ...known, ...Object.fromEntries(fresh.map((choice) => [choice.id, choice])) },
          refused: refused.filter(({ id }) => !next.ids.includes(id))
        });
      }, "pick"),
      /**
       * Let go of one of the chosen.
       *
       * @param {number} id It.
       * @returns {void}
       */
      letGo: /* @__PURE__ */ __name((id) => {
        if (now.current.stand === "idle") {
          put({
            picked: release(now.current.picked, [id]),
            refused: now.current.refused.filter((one) => one.id !== id)
          });
        }
      }, "letGo"),
      /**
       * Add what is picked.
       *
       * @returns {void}
       */
      send: /* @__PURE__ */ __name(() => {
        const { stand, picked: { ids } } = now.current;
        if (stand === "idle" && ids.length > 0 && ids.length <= MOST) {
          put({ stand: "out", fault: null, told: null, refused: [] });
          sent.current = ids;
          track("planadding", carry(ids)).catch(notifyError);
        }
      }, "send"),
      /**
       * Read the template again.
       *
       * @returns {void}
       */
      readAgain: /* @__PURE__ */ __name(() => {
        if (now.current.stand === "unknown") {
          put({ stand: "out" });
          track("planadding", look(sent.current)).catch(notifyError);
        }
      }, "readAgain"),
      /**
       * What is to be told as the window goes.
       *
       * @returns {object|null} It.
       */
      end: /* @__PURE__ */ __name(() => {
        const { stand, refused } = now.current;
        if (stand === "unknown") {
          return endOf(0, true);
        }
        return done.current.added.length + done.current.found.length > 0 ? endOf(refused.length, false) : null;
      }, "end"),
      has
    };
  }, []);
  const shown = host.inside.join();
  const first = useRef(true);
  useEffect(() => {
    if (!first.current) {
      ways.has(latest.current.inside);
    }
    first.current = false;
  }, [shown, ways]);
  useEffect(() => {
    done.current.left = false;
    return () => {
      done.current.left = true;
    };
  }, []);
  return { ...state, ...ways };
}, "useAdd");
export {
  useAdd
};
//# sourceMappingURL=useadd.dev.js.map
