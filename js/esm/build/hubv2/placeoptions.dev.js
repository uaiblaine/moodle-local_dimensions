var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The positions "Move to…" offers under the parent that is chosen, for one competency or for several that land as a block.
 *
 * Up to a hundred siblings they are a list, each place named by the one it follows; above that a number, since a list of
 * hundreds is no way to choose. Both make the same kind of place a drag makes (movesteps.ts), so the dialogue reaches every
 * place a drag reaches. The position a person reads counts from 1, among the siblings without the ones that move.
 *
 * One opens on the place it has. Several open on the end, which is a choice of its own in their list (END), since it leaves those
 * that are under the parent already where they are.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/placeoptions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { among } from "./blockplace";
import { AROUND, PAGE_MAX, atTheEnd } from "./movesteps";
const LIST_MAX = 100;
const END = 0;
const placeOptions = /* @__PURE__ */ __name((parent, others) => Array.from({ length: others.length + 1 }, (none, position) => ({
  number: position + 1,
  follows: others[position - 1]?.name ?? null,
  place: { parent, position, after: others[position - 1]?.id ?? null, before: others[position]?.id ?? null }
})), "placeOptions");
const positionControl = /* @__PURE__ */ __name((parent, children, ids, own) => {
  if (children === null) {
    return { kind: "end", place: atTheEnd(parent) };
  }
  const several = ids.length > 1;
  const others = children.total - own.length;
  const chosen = several || own.length === 0 ? others + 1 : own[0] + 1;
  if (others > LIST_MAX) {
    return { kind: "number", max: others + 1, chosen };
  }
  const read = children.items.length;
  if (read < children.total) {
    return { kind: "reading", page: { parent, from: read, count: Math.min(PAGE_MAX, children.total - read) } };
  }
  return {
    kind: "list",
    options: placeOptions(parent, children.items.filter((item) => !ids.includes(item.id))),
    chosen: several ? END : chosen
  };
}, "positionControl");
const heldNumber = /* @__PURE__ */ __name((typed, max) => {
  const text = typed.trim();
  if (!/^[+-]?\d+$/.test(text)) {
    return { number: null, corrected: false };
  }
  const number = Math.min(max, Math.max(1, Number(text)));
  return { number, corrected: number !== Number(text) };
}, "heldNumber");
const neighbourPage = /* @__PURE__ */ __name((parent, number, own) => ({ parent, from: Math.max(0, among(number - 1, own) - AROUND), count: 2 * AROUND + 2 }), "neighbourPage");
const numberedPlace = /* @__PURE__ */ __name((parent, number, max, page, ids, own) => {
  const position = number - 1;
  const sibling = /* @__PURE__ */ __name((place) => {
    const found = place < 0 ? void 0 : page?.items[among(place, own) - page.from];
    return found && !ids.includes(found.id) ? found : void 0;
  }, "sibling");
  const after = sibling(position - 1);
  const before = sibling(position);
  return {
    place: {
      parent,
      position: number === max && !after ? "last" : position,
      after: after?.id ?? null,
      before: before?.id ?? null
    },
    follows: position === 0 ? null : after?.name
  };
}, "numberedPlace");
export {
  END,
  LIST_MAX,
  heldNumber,
  neighbourPage,
  numberedPlace,
  placeOptions,
  positionControl
};
//# sourceMappingURL=placeoptions.dev.js.map
