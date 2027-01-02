var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The competencies of a template under the structures they are of: each structure and, in it, each competency they stand under, in
 * the order in which the plan first comes to one of theirs. It is a way to look at the plan, and no order of its own.
 *
 * Those of a structure's first level stand right under its name, whatever comes first in the plan: after others they would be read
 * as of the one named over those.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/structures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const together = /* @__PURE__ */ __name((all, of) => {
  const groups = /* @__PURE__ */ new Map();
  all.forEach((one) => groups.set(of(one), [...groups.get(of(one)) ?? [], one]));
  return [...groups.values()];
}, "together");
const byStructure = /* @__PURE__ */ __name((competencies) => together(competencies, ({ frameworkid }) => frameworkid).map((own) => {
  const parts = together(own, ({ parentid, path }) => path === "" ? 0 : parentid).map((rows) => ({ parentid: rows[0].path === "" ? 0 : rows[0].parentid, path: rows[0].path, rows }));
  const [{ frameworkid, frameworkname: name }] = own;
  return {
    frameworkid,
    name,
    count: own.length,
    parts: [...parts.filter(({ parentid }) => parentid === 0), ...parts.filter(({ parentid }) => parentid !== 0)]
  };
}), "byStructure");
const inDrawnOrder = /* @__PURE__ */ __name((competencies, by) => by === "plan" ? competencies : byStructure(competencies).flatMap(({ parts }) => parts.flatMap(({ rows }) => rows)), "inDrawnOrder");
export {
  byStructure,
  inDrawnOrder
};
//# sourceMappingURL=structures.dev.js.map
