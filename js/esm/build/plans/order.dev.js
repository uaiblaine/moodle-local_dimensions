var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Where a competency goes in a template's order, and what the person did to that order which is not stored yet.
 *
 * A place is the two neighbours the person saw, never a number: the server takes the same two (local\template_order slot()), so a
 * colleague's change meanwhile shifts nothing. What is being written lies over what was read, one after the other, so one that is
 * refused goes alone and the others stay.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/order
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const slotOf = /* @__PURE__ */ __name((rest, { after, before }) => {
  if (after === 0) {
    return 0;
  }
  const above = rest.findIndex((id) => id === after);
  const below = rest.findIndex((id) => id === before);
  if (above >= 0) {
    return above + 1;
  }
  return below >= 0 ? below : null;
}, "slotOf");
const spotAt = /* @__PURE__ */ __name((ids, id, at) => {
  const rest = ids.filter((one) => one !== id);
  return at < 0 || at > rest.length ? null : { after: rest[at - 1] ?? 0, before: rest[at] ?? null };
}, "spotAt");
const isAt = /* @__PURE__ */ __name((order, id, { after, before }) => {
  const at = order.indexOf(id);
  return at >= 0 && (order[at - 1] ?? 0) === after && (order[at + 1] ?? null) === before;
}, "isAt");
const over = /* @__PURE__ */ __name((competencies, laid) => {
  const there = competencies.find(({ id }) => id === laid.id);
  const rest = competencies.filter((one) => one !== there);
  if (laid.does === "remove") {
    return rest.filter(({ id }) => !laid.others?.includes(id));
  }
  const at = slotOf(rest.map(({ id }) => id), laid);
  if (laid.does === "put") {
    return there ? competencies : [...rest.slice(0, at ?? rest.length), laid.competency, ...rest.slice(at ?? rest.length)];
  }
  return there && at !== null ? [...rest.slice(0, at), there, ...rest.slice(at)] : competencies;
}, "over");
const laidOver = /* @__PURE__ */ __name((competencies, laid) => laid.reduce(over, competencies), "laidOver");
export {
  isAt,
  laidOver,
  slotOf,
  spotAt
};
//# sourceMappingURL=order.dev.js.map
