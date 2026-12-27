var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What a scale's marks mean for a rule that completes a competency.
 *
 * Core gives the scale's default value to whoever a rule completes. When that value is not proficient the competency does not count
 * as completed, in a plan or for the rule of the one above it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/scalefacts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const valuesOf = /* @__PURE__ */ __name((node, framework) => node.scalevalues?.length === 0 ? framework : node.scalevalues ?? [], "valuesOf");
const weakDefault = /* @__PURE__ */ __name((values) => {
  const value = values.find(({ isdefault }) => isdefault);
  return value && !value.proficient ? value.name : null;
}, "weakDefault");
export {
  valuesOf,
  weakDefault
};
//# sourceMappingURL=scalefacts.dev.js.map
