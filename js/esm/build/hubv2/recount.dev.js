var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Puts a competency as it was just read, with its branch. One with more children than its branch has, or fewer, has them read
 * first, and both are put at once: a rule may be of all of them, and between the two it would be judged by the new number with the
 * children of the old one.
 *
 * While they are read nothing is put, and an answer that is to be judged with them waits (after()). Where they cannot
 * be read the competency is put all the same, and its branch is stale from then on (tree.Branch).
 *
 * An answer about a branch that somebody else has put meanwhile says nothing of it any more: which of the two is the newer one is
 * not known. The competency is judged by what is there then, and its children are read once more where that is not all of them.
 *
 * @module     local_dimensions/hubv2/recount
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { insertChildren, isBranchOld, putFresh } from "./tree";
const putRead = /* @__PURE__ */ __name((tree, fresh, page) => {
  const known = tree.nodes[fresh.id];
  if (!known) {
    return tree;
  }
  const put = (known.readat ?? 0) > (fresh.readat ?? 0) ? tree : putFresh(tree, fresh);
  return page ? insertChildren(put, fresh.id, page) : put;
}, "putRead");
const readFor = /* @__PURE__ */ __name(async (fresh, host) => {
  const { treeRef, commit, read } = host;
  const before = treeRef.current.branches[fresh.id];
  let page = null;
  try {
    page = await read(fresh.id);
  } finally {
    const given = treeRef.current.branches[fresh.id] === before ? page : null;
    commit((current) => putRead(current, fresh, given));
  }
  const known = treeRef.current.nodes[fresh.id];
  if (known && treeRef.current.branches[fresh.id]?.stale) {
    await readFor(known, host);
  }
}, "readFor");
const recounter = /* @__PURE__ */ __name(() => {
  const out = /* @__PURE__ */ new Set();
  return {
    /**
     * Put one.
     *
     * @param {object} fresh The competency.
     * @param {object} host What it needs of the workspace.
     * @returns {Promise|null} What there is to wait for, null when it is put.
     */
    put: /* @__PURE__ */ __name((fresh, { treeRef, commit, read }) => {
      if (!fresh.haschildren || !isBranchOld(treeRef.current, fresh)) {
        commit((current) => putFresh(current, fresh));
        return null;
      }
      const reading = readFor(fresh, { treeRef, commit, read });
      const over = reading.catch(() => void 0).then(() => out.delete(over));
      out.add(over);
      return reading;
    }, "put"),
    /**
     * Have an answer wait for the children on their way as it comes.
     *
     * @param {Promise} answer The answer.
     * @returns {Promise} The same, then; rejects as it does.
     */
    after: /* @__PURE__ */ __name(async (answer) => {
      const given = await answer;
      await Promise.all([...out]);
      return given;
    }, "after")
  };
}, "recounter");
export {
  recounter
};
//# sourceMappingURL=recount.dev.js.map
