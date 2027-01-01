var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * How somebody goes about the network of relations: along a relation by the side keys, and to a competency the tree has not read.
 *
 * Whatever is done to a competency goes by the tree: its menu, its form, its panel. So a press on a card the tree lacks reads the
 * way to it first, and what was asked of it is done then, once: a second press of a double click joins the first. Who goes on to
 * another competency meanwhile is not brought back, and a command opens nothing over who has walked on from its card.
 *
 * @module     local_dimensions/hubv2/usenetworkways
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef } from "react";
import { notifyError } from "./amd";
import { goTo } from "./goto";
import { competencyKey, competencyOf } from "./graph";
import { isModified } from "./keynav";
import { sideOf } from "./networkview";
import { track } from "./pending";
import { CARD_NODE } from "./usefingers";
import { useWentOn } from "./usewenton";
const SIDES = { ArrowRight: true, ArrowLeft: false };
const useSides = /* @__PURE__ */ __name(() => {
  const last = useRef(null);
  return useCallback((drawing, key, pressed) => {
    const [right, id] = [isModified(pressed) ? void 0 : SIDES[pressed.key], competencyOf(key)];
    if (right === void 0 || id === null) {
      last.current = null;
      return null;
    }
    const to = sideOf(drawing, id, right, last.current);
    if (to !== null) {
      last.current = { at: to, from: id, right };
    }
    return to === null ? "" : competencyKey(to);
  }, []);
}, "useSides");
const ifStill = /* @__PURE__ */ __name((act) => {
  const had = document.activeElement;
  return () => {
    const active = document.activeElement;
    if (active === had || active === null || active === document.body) {
      act();
    }
  };
}, "ifStill");
const useOnceThere = /* @__PURE__ */ __name((host) => {
  const asked = useRef(null);
  return useCallback((id, what, here) => {
    const at = host.current;
    if (at.has(id)) {
      what();
      return;
    }
    const act = here ? ifStill(what) : what;
    if (asked.current?.id === id) {
      asked.current.acts.push(act);
      return;
    }
    const [mine, since] = [{ id, acts: [act] }, at.choices()];
    asked.current = mine;
    const known = at.above(id);
    track("reveal", (known === null ? at.find(id) : Promise.resolve(known)).then((path) => goTo(id, path, {
      open: at.open,
      find: at.find,
      has: at.has,
      gone: at.gone,
      /**
       * Do all that was asked of it meanwhile, in that order.
       *
       * @returns {void}
       */
      select: /* @__PURE__ */ __name(() => mine.acts.forEach((one) => one()), "select"),
      /**
       * Whether nobody went on to another.
       *
       * @returns {boolean} Whether it is so.
       */
      still: /* @__PURE__ */ __name(() => asked.current === mine && at.choices() === since, "still")
    })).finally(() => {
      if (asked.current === mine) {
        asked.current = null;
      }
    })).catch(notifyError);
  }, [host]);
}, "useOnceThere");
const useNewcomer = /* @__PURE__ */ __name((drawing, made, join) => {
  const before = useRef({ boxes: null, made: [] });
  const latest = useRef({ made, join });
  latest.current = { made, join };
  const boxes = drawing?.boxes ?? null;
  useEffect(() => {
    const { boxes: was, made: had } = before.current;
    const { made: has } = latest.current;
    before.current = { boxes, made: has };
    if (!was || !boxes) {
      return;
    }
    const came = Object.keys(boxes).find((key) => !was[key] && has.some((pair) => pair.map(competencyKey).includes(key)));
    const turned = [[has, had], [had, has]].some(([some, others]) => some.some((pair) => !others.some(([a, b]) => a === pair[0] && b === pair[1]) && pair.map(competencyKey).every((key) => was[key] && boxes[key])));
    if (came !== void 0 || turned) {
      latest.current.join(came ?? null, Object.values(was));
    }
  }, [boxes]);
}, "useNewcomer");
const useStateFocus = /* @__PURE__ */ __name((stage, place, owed) => {
  const before = useRef(stage);
  const latest = useRef(owed);
  latest.current = owed;
  useEffect(() => {
    const was = before.current;
    before.current = stage;
    if (stage !== "none" && stage !== "lost") {
      return;
    }
    const active = document.activeElement;
    const isowed = latest.current() || was === "drawn";
    const onnothing = active === null || active === document.body || active.closest(CARD_NODE) !== null;
    if (isowed && onnothing) {
      place.current?.focus();
    }
  }, [stage, place]);
}, "useStateFocus");
const useLedOnceRead = /* @__PURE__ */ __name((waiting, quietly, network, drawn, lead, untold) => {
  useEffect(() => {
    const id = waiting.current === null ? null : competencyOf(waiting.current);
    if (id === null || !network.on || network.waits || drawn.has(id)) {
      return;
    }
    if (network.lacks(id)) {
      [waiting.current, quietly.current] = [null, false];
      untold();
    } else if (!lead(id)) {
      [waiting.current, quietly.current] = [null, false];
    }
  });
  useWentOn(() => waiting.current !== null && network.on && network.waits, () => {
    quietly.current = true;
  });
}, "useLedOnceRead");
export {
  useLedOnceRead,
  useNewcomer,
  useOnceThere,
  useSides,
  useStateFocus
};
//# sourceMappingURL=usenetworkways.dev.js.map
