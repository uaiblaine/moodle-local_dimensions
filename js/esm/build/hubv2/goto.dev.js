var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Going to a competency that is known by a name alone: one of a lens's list, a finding, a result of the search. The name may be
 * older than the framework, so it is selected only once the tree has it; and so may its place be, so one that is not where it was
 * said to be is looked for before it is said to be gone.
 *
 * @module     local_dimensions/hubv2/goto
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const goTo = /* @__PURE__ */ __name(async (id, pathids, host) => {
  if (pathids !== null) {
    await host.open(id, pathids);
    const place = host.has(id) || host.still?.() === false ? null : await host.find(id);
    if (place !== null) {
      await host.open(id, place);
    }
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
