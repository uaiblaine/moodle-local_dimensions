var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The branches a reload left behind, opened again, and the way to the competency that was selected and to the one whose branch
 * stood alone on the map (carry.ts says what is kept).
 *
 * Each branch is read by itself. One that is lost has its row again in its own place, as when it is opened by hand, and all the
 * others come back all the same: whoever has a branch that failed is who presses "Refresh". What could only be reached through a
 * lost one is not asked for again, since each such request may take as long as the line lets it. A refusal of the server's stops
 * nothing either, and is reported once everything else was tried.
 *
 * Pure but for the reading, which the workspace does: Jest holds it with a tree of its own.
 *
 * @module     local_dimensions/hubv2/openagain
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { isRefusal } from "./moves";
import { ROOT } from "./tree";
const openAgain = /* @__PURE__ */ __name(async ({ expanded, loaded, selected, only }, host) => {
  const stopped = /* @__PURE__ */ new Map();
  const told = /* @__PURE__ */ new Map();
  let refused = null;
  const attempt = /* @__PURE__ */ __name(async (job, at) => {
    try {
      await job();
      return null;
    } catch (error) {
      const asked = at();
      const refusal = isRefusal(error);
      refused ??= refusal ? error : null;
      stopped.set(asked.parent, refusal ? null : asked);
      return asked.parent;
    }
  }, "attempt");
  const reach = /* @__PURE__ */ __name(async (id, pathids) => {
    const end = /* @__PURE__ */ __name(() => [ROOT, ...pathids].find((parent, index) => !host.has(pathids[index] ?? id)), "end");
    const before = end();
    return before !== void 0 && stopped.has(before) ? before : attempt(() => host.path(id, pathids), () => {
      const parent = end() ?? pathids.at(-1) ?? ROOT;
      return { parent, had: host.read(parent) };
    });
  }, "reach");
  const reload = /* @__PURE__ */ __name((parent) => {
    const asked = { parent, had: host.read(parent) };
    return attempt(() => host.reload(parent, loaded[parent] ?? 1), () => asked);
  }, "reload");
  const tell = /* @__PURE__ */ __name((parent) => {
    const asked = parent === null ? null : stopped.get(parent);
    if (asked) {
      told.set(asked.parent, asked);
    }
  }, "tell");
  if ((loaded[ROOT] ?? 0) > (host.read(ROOT) ?? 0)) {
    tell(await reload(ROOT));
  }
  for (const { id, pathids } of expanded) {
    if (await reach(id, pathids) !== null || !host.has(id)) {
      continue;
    }
    const lost = await reload(id);
    tell(lost);
    if (lost === null) {
      host.open([id]);
    }
  }
  if (only && !expanded.some(({ id }) => id === only.id) && await reach(only.id, only.pathids) === null && host.has(only.id) && loaded[only.id] !== void 0) {
    tell(await reload(only.id));
  }
  if (selected) {
    const lost = await reach(selected.id, selected.pathids);
    tell(lost);
    if (lost === null) {
      host.open(selected.pathids);
    }
  }
  if (told.size > 0) {
    host.miss([...told.values()]);
  }
  return refused;
}, "openAgain");
export {
  openAgain
};
//# sourceMappingURL=openagain.dev.js.map
