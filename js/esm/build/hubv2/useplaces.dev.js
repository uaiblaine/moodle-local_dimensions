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
import { blockCalls } from "./blockplace";
import { rulesLost } from "./move";
import { resolvePlace } from "./moves";
import { PAGE_MAX, atTheEnd, withoutMoving } from "./movesteps";
import { track } from "./pending";
import { END, heldNumber, neighbourPage, numberedPlace, positionControl } from "./placeoptions";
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
const standing = /* @__PURE__ */ __name((target, children, mover) => {
  const read = new Map(Object.entries(children.at).map(([index, row]) => [row.id, Number(index)]));
  return mover.stands.flatMap(({ id, parent, index }) => {
    const found = read.get(id);
    if (found !== void 0) {
      return [{ id, index: found }];
    }
    const believed = mover.ids.length > 1 && parent === target && index >= 0 && index < children.total;
    return believed && children.at[index] === void 0 ? [{ id, index }] : [];
  }).sort((a, b) => a.index - b.index);
}, "standing");
const pageAround = /* @__PURE__ */ __name((children, number, moving) => {
  const from = Math.max(0, number - 2);
  return { from, items: Array.from({ length: 3 + moving }, (none, step) => children.at[from + step]) };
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
const NO_CHOICE = {
  control: null,
  number: 1,
  follows: void 0,
  place: null,
  same: false,
  calls: 0,
  missing: false,
  own: []
};
const numbered = /* @__PURE__ */ __name((base, input, opens, ids) => {
  const { max, parent, children, own } = base;
  const held = input.typed === null ? opens : heldNumber(input.typed, max).number;
  if (held === null) {
    return { number: opens, place: null, follows: void 0, missing: false };
  }
  const { place, follows } = numberedPlace(parent, held, max, pageAround(children, held, own.length), ids, own);
  const missing = follows === void 0 && input.sought !== held;
  if (ids.length > 1 && held === max) {
    return { number: held, place: atTheEnd(parent), follows, missing };
  }
  return { number: held, place: missing ? null : place, follows, missing };
}, "numbered");
const ofList = /* @__PURE__ */ __name((target, options, number) => ({
  number,
  follows: void 0,
  missing: false,
  place: number === END ? atTheEnd(target) : options[number - 1]?.place ?? null
}), "ofList");
const choiceOf = /* @__PURE__ */ __name((target, facts, mover, input) => {
  if (target === null || facts === null) {
    return NO_CHOICE;
  }
  const { children } = facts;
  const { ids } = mover;
  const several = ids.length > 1;
  if (children === null) {
    return {
      ...NO_CHOICE,
      control: positionControl(target, null, ids, []),
      place: atTheEnd(target),
      same: several && mover.stands.every(({ parent }) => parent === target)
    };
  }
  const stands = standing(target, children, mover);
  const own = stands.map(({ index }) => index);
  const control = positionControl(target, listed(children), ids, own);
  if (control.kind === "end" || control.kind === "reading") {
    return { ...NO_CHOICE, control };
  }
  const wanted = mover.asked && mover.asked.parent === target ? mover.asked : null;
  const opens = wanted ? numberOf(wanted, children, ids[0]) : control.chosen;
  const found = control.kind === "list" ? ofList(target, control.options, input.picked ?? opens) : numbered({ max: control.max, parent: target, children, own }, input, opens, ids);
  const untouched = input.picked === null && input.typed === null;
  const place = wanted && untouched ? wanted : found.place;
  if (!several) {
    return { ...found, control, place, own, calls: 0, same: own.length > 0 && found.number === own[0] + 1 };
  }
  const calls = place ? blockCalls({ total: children.total, own: stands }, ids, place.position) : 0;
  return { ...found, control, place, own, calls, same: place !== null && calls === 0 };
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
      const { mover: { ids, stands, asked: place }, read: reader } = latest.current;
      const pages = [{ parent: target, from: 0, count: PAGE_MAX }];
      const [first] = stands;
      const around = [
        ids.length === 1 && first.parent === target ? first.index : 0,
        place && place.parent === target && place.position !== "last" ? place.position : 0
      ].filter((index) => index >= PAGE_MAX - 1);
      around.forEach((index) => pages.push({ parent: target, from: index - PAGE_MAX / 2, count: PAGE_MAX }));
      const nodes = [...old, ...target === ROOT ? [] : [target]];
      const reading = await reader({ nodes, pages });
      const above = target === ROOT ? null : reading.nodes[old.length];
      let children = pages.reduce((known2, { from }, index) => withRows(known2, from, reading.pages[index]), null);
      const rules = moves ? rulesLost(reading.nodes.slice(0, old.length), above) : [];
      for (let turn = 0; children && turn <= ids.length; turn++) {
        const own2 = standing(target, children, latest.current.mover).map(({ index }) => index);
        const control2 = positionControl(target, listed(children), ids, own2);
        if (control2.kind !== "reading") {
          break;
        }
        const rest = await reader({ nodes: [], pages: [control2.page] });
        children = withRows(children, control2.page.from, rest.pages[0]);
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
  const { control, number, missing, own } = choice;
  const ownkey = own.join(",");
  useEffect(() => {
    if (!missing || target === null) {
      return void 0;
    }
    const ask = asked.current;
    const timer = window.setTimeout(() => {
      const page = neighbourPage(target, number, ownkey === "" ? [] : ownkey.split(",").map(Number));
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
  }, [missing, target, number, ownkey]);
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
    calls: choice.calls,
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
