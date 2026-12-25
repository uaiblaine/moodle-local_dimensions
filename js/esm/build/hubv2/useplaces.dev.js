var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What "Move to" reads of the parent that is chosen: its children, for the position, and the parents that would lose a rule.
 *
 * Read again at every choice, in one request, and never taken from the tree on screen: the rules are what the dialogue warns
 * of, and the names beside a position are how a person knows where it is. Over a hundred children only the ends that matter
 * are read: the first rows, those around the competency, and those around a number as it is typed.
 *
 * What leaves this module (a reading) is given to it. What is offered is worked out by placeoptions.ts, which is pure.
 *
 * @module     local_dimensions/hubv2/useplaces
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { notifyError } from "./amd";
import { rulesLost } from "./move";
import { resolvePlace } from "./moves";
import { PAGE_MAX, withoutMoving } from "./movesteps";
import { track } from "./pending";
import { heldNumber, neighbourPage, numberedPlace, positionControl } from "./placeoptions";
import { ROOT } from "./tree";
const NEIGHBOUR_WAIT = 300;
const withRows = /* @__PURE__ */ __name((known, from, page) => ({
  at: {
    ...known?.at,
    ...Object.fromEntries(page.items.map((item, index) => [from + index, { id: item.id, name: item.shortname }]))
  },
  total: page.total
}), "withRows");
const listed = /* @__PURE__ */ __name((children) => {
  const items = [];
  while (children.at[items.length] !== void 0) {
    items.push(children.at[items.length]);
  }
  return { items, total: children.total };
}, "listed");
const rowOf = /* @__PURE__ */ __name((children, id) => Number(Object.entries(children.at).find(([, row]) => row.id === id)?.[0] ?? -1), "rowOf");
const pageAround = /* @__PURE__ */ __name((children, number) => {
  const from = Math.max(0, number - 2);
  return { from, items: [0, 1, 2, 3].map((step) => children.at[from + step]) };
}, "pageAround");
const numberOf = /* @__PURE__ */ __name((asked, children, id) => {
  const ids = {
    at: Object.fromEntries(Object.entries(children.at).map(([index, row]) => [index, row.id])),
    total: children.total
  };
  const others = withoutMoving(ids, id);
  const fallback = asked.position === "last" ? others.total : Math.min(asked.position, others.total);
  return (resolvePlace(asked, others) ?? fallback) + 1;
}, "numberOf");
const NO_CHOICE = { control: null, number: 1, follows: void 0, place: null, same: false, missing: false };
const numbered = /* @__PURE__ */ __name((base, input, opens, id) => {
  const { max, parent, children, index } = base;
  const held = input.typed === null ? opens : heldNumber(input.typed, max).number;
  if (held === null) {
    return { number: opens, place: null, follows: void 0, missing: false };
  }
  const { place, follows } = numberedPlace(parent, held, max, pageAround(children, held), id, index);
  const missing = follows === void 0 && input.sought !== held;
  return { number: held, place: missing ? null : place, follows, missing };
}, "numbered");
const choiceOf = /* @__PURE__ */ __name((target, facts, mover, input) => {
  if (target === null || facts === null || mover === null) {
    return NO_CHOICE;
  }
  const { children } = facts;
  const index = children === null ? -1 : rowOf(children, mover.id);
  const control = positionControl(target, children && listed(children), mover.id, index);
  if (children === null || control.kind === "end" || control.kind === "reading") {
    return { ...NO_CHOICE, control, place: control.kind === "end" ? control.place : null };
  }
  const wanted = mover.asked && mover.asked.parent === target ? mover.asked : null;
  const opens = wanted ? numberOf(wanted, children, mover.id) : control.chosen;
  const number = input.picked ?? opens;
  const found = control.kind === "list" ? { number, place: control.options[number - 1]?.place ?? null, follows: void 0, missing: false } : numbered({ max: control.max, parent: target, children, index }, input, opens, mover.id);
  const untouched = input.picked === null && input.typed === null;
  return {
    ...found,
    control,
    place: wanted && untouched ? wanted : found.place,
    same: mover.parent === target && found.number === index + 1
  };
}, "choiceOf");
const usePlaces = /* @__PURE__ */ __name((target, leaving, mover, known, read) => {
  const [facts, setFacts] = useState(null);
  const [picked, setPicked] = useState(null);
  const [typed, setTyped] = useState(null);
  const [corrected, setCorrected] = useState(null);
  const [sought, setSought] = useState(null);
  const asked = useRef(0);
  const latest = useRef({ mover, read });
  latest.current = { mover, read };
  useEffect(() => {
    const ask = ++asked.current;
    setPicked(null);
    setTyped(null);
    setCorrected(null);
    setSought(null);
    if (target === null) {
      setFacts(null);
      return;
    }
    const old = leaving === "" ? [] : leaving.split(",").map(Number).filter((id) => id !== ROOT && id !== target);
    const moves = leaving !== String(target);
    track("moveto", (async () => {
      const { mover: one, read: reader } = latest.current;
      const pages = one ? [{ parent: target, from: 0, count: PAGE_MAX }] : [];
      const around = one && [
        one.parent === target ? one.index : 0,
        one.asked && one.asked.parent === target && one.asked.position !== "last" ? one.asked.position : 0
      ].filter((index) => index >= PAGE_MAX - 1);
      around?.forEach((index) => pages.push({ parent: target, from: index - PAGE_MAX / 2, count: PAGE_MAX }));
      const nodes = [...old, ...target === ROOT ? [] : [target]];
      const reading = await reader({ nodes, pages });
      const above = target === ROOT ? null : reading.nodes[old.length];
      let children = null;
      pages.forEach(({ from }, index) => {
        children = withRows(children, from, reading.pages[index]);
      });
      const rules = moves ? rulesLost(reading.nodes.slice(0, old.length), above) : [];
      if (one && children) {
        const control2 = positionControl(target, listed(children), one.id, rowOf(children, one.id));
        if (control2.kind === "reading") {
          const rest = await reader({ nodes: [], pages: [control2.page] });
          children = withRows(children, control2.page.from, rest.pages[0]);
        }
      }
      return { parent: target, rules, name: above?.node?.shortname ?? null, children };
    })()).catch((error) => {
      notifyError(error);
      return { parent: target, rules: [], name: null, children: null };
    }).then((next) => {
      if (ask === asked.current) {
        setFacts(next);
      }
      return null;
    }).catch(notifyError);
  }, [target, leaving]);
  const current = facts !== null && facts.parent === target ? facts : null;
  const choice = useMemo(
    () => choiceOf(target, current, mover, { picked, typed, sought }),
    [target, current, mover, picked, typed, sought]
  );
  const { control, number, missing } = choice;
  useEffect(() => {
    if (!missing || target === null) {
      return void 0;
    }
    const ask = asked.current;
    const timer = window.setTimeout(() => {
      const page = neighbourPage(target, number);
      track("moveto", latest.current.read({ nodes: [], pages: [page] })).then((reading) => {
        if (ask === asked.current) {
          setFacts((now) => now && { ...now, children: withRows(now.children, page.from, reading.pages[0]) });
        }
        return null;
      }).catch(() => null).then(() => {
        if (ask === asked.current) {
          setSought(number);
        }
        return null;
      }).catch(notifyError);
    }, NEIGHBOUR_WAIT);
    return () => window.clearTimeout(timer);
  }, [missing, target, number]);
  return {
    reading: target !== null && current === null,
    rules: current?.rules ?? known,
    name: current?.name ?? null,
    control,
    number,
    typed: typed ?? String(number),
    corrected,
    follows: choice.follows,
    place: choice.place,
    same: choice.same,
    /**
     * Choose a place of the list.
     *
     * @param {number} next Its number.
     * @returns {void}
     */
    pick: /* @__PURE__ */ __name((next) => setPicked(next), "pick"),
    /**
     * Take what is typed in the number's field.
     *
     * @param {string} text The text.
     * @returns {void}
     */
    type: /* @__PURE__ */ __name((text) => {
      setTyped(text);
      setCorrected(null);
    }, "type"),
    /**
     * Bring the number back to what there is as the field is left; nothing in it is the number it opened with.
     *
     * @returns {void}
     */
    leave: /* @__PURE__ */ __name(() => {
      if (control?.kind !== "number" || typed === null) {
        return;
      }
      const next = heldNumber(typed, control.max);
      setTyped(next.number === null ? null : String(next.number));
      setCorrected(next.corrected ? next.number : null);
    }, "leave")
  };
}, "usePlaces");
export {
  NEIGHBOUR_WAIT,
  usePlaces
};
//# sourceMappingURL=useplaces.dev.js.map
