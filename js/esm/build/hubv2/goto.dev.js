var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Going to a competency that is known by a name alone: one of a lens's list, a finding, a result of the search. The name may be
 * older than the framework, so it is selected only once the tree has it.
 *
 * @module     local_dimensions/hubv2/goto
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const goTo = /* @__PURE__ */ __name(async (id, pathids, host) => {
  if (pathids !== null) {
    await host.open(id, pathids);
  }
  if (host.still?.() === false) {
    return false;
  }
  if (pathids === null || !host.has(id)) {
    host.gone();
    return false;
  }
  host.select(id);
  return true;
}, "goTo");
export {
  goTo
};
//# sourceMappingURL=goto.dev.js.map
