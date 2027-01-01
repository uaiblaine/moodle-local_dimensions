var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A scale's marks, which value is the default and which are proficient: how they are written, and what they mean for a rule that
 * completes a competency.
 *
 * Core gives the scale's default value to whoever a rule completes. When that value is not proficient the competency does not count
 * as completed, in a plan or for the rule of the one above it.
 *
 * The marks go by the values' places, so those of one scale mean nothing on another. The scale's id is written as text, as core's
 * own dialogue writes it: it compares it by type, and over a number it opens without the marks.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/scalefacts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const valuesOf = /* @__PURE__ */ __name((node, framework) => node.scalevalues?.length === 0 ? framework : node.scalevalues ?? [], "valuesOf");
const givenBy = /* @__PURE__ */ __name((values) => {
  const value = values.find(({ isdefault }) => isdefault);
  if (!value) {
    return { kind: "unknown" };
  }
  return value.proficient ? { kind: "proficient" } : { kind: "weak", value: value.name };
}, "givenBy");
const weakDefault = /* @__PURE__ */ __name((values) => {
  const given = givenBy(values);
  return given.kind === "weak" ? given.value : null;
}, "weakDefault");
const marksOf = /* @__PURE__ */ __name((json, scaleid) => {
  let parts = null;
  try {
    parts = JSON.parse(json);
  } catch {
  }
  const [head, ...values] = Array.isArray(parts) ? parts : [];
  const own = String(head?.scaleid) === String(scaleid) ? values : [];
  const marked = /* @__PURE__ */ __name((mark) => own.filter((value) => Boolean(Number(value?.[mark]))).map((value) => Number(value?.id)), "marked");
  return { chosen: marked("scaledefault")[0] ?? 0, proficient: marked("proficient") };
}, "marksOf");
const configOf = /* @__PURE__ */ __name((scaleid, values, { chosen, proficient }) => JSON.stringify([
  { scaleid: String(scaleid) },
  ...values.map(({ id }) => ({ id, scaledefault: Number(id === chosen), proficient: Number(proficient.includes(id)) }))
]), "configOf");
const missingMarks = /* @__PURE__ */ __name(({ chosen, proficient }) => [
  ...chosen === 0 ? ["default"] : [],
  ...proficient.length === 0 ? ["proficient"] : []
], "missingMarks");
const isSameMarks = /* @__PURE__ */ __name((one, other) => one.chosen === other.chosen && [...one.proficient].sort().join() === [...other.proficient].sort().join(), "isSameMarks");
export {
  configOf,
  givenBy,
  isSameMarks,
  marksOf,
  missingMarks,
  valuesOf,
  weakDefault
};
//# sourceMappingURL=scalefacts.dev.js.map
