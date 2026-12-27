var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The branches as they are opened and read on: one request for each at a time, what is said while it is out, and what becomes of
 * one that was lost.
 *
 * A page nobody answered leaves its row in the tree and its card on the map (tree.failBranch()), which ask for it again; a refusal
 * of the server's is no lost answer, and is thrown for who asked to report. The words are the workspace's to say, once for both
 * panes: a wait once it has lasted (useslowly.ts), a loss at once.
 *
 * @module     local_dimensions/hubv2/usebranches
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useRef, useState } from "react";
import { isRefusal } from "./moves";
import { moreWords } from "./morewords";
import { track } from "./pending";
import { fill } from "./strings";
import { ROOT, failBranch, hasBranch, insertChildren, isExpanded, setExpanded } from "./tree";
import { useAnnouncer } from "./useannouncer";
import { useSlowly } from "./useslowly";
const useBranches = /* @__PURE__ */ __name((host) => {
  const { labels, rootname, treeRef } = host;
  const latest = useRef(host);
  latest.current = host;
  const [opening, setOpening] = useState([]);
  const [paging, setPaging] = useState([]);
  const out = useRef(/* @__PURE__ */ new Set());
  const { words: lost, announce: alarm } = useAnnouncer();
  const nameOf = /* @__PURE__ */ __name((parent) => parent === ROOT ? rootname : treeRef.current.nodes[parent]?.shortname ?? "", "nameOf");
  const lose = useCallback((parent, asked2, error) => {
    if (isRefusal(error)) {
      throw error;
    }
    const { commit, treeRef: tree, labels: words, rootname: root } = latest.current;
    const before = tree.current;
    if (!asked2) {
      return;
    }
    commit((current) => failBranch(current, parent));
    if (tree.current !== before) {
      const of = parent === ROOT ? root : tree.current.nodes[parent].shortname;
      alarm(hasBranch(tree.current, parent) ? words.hubv2_more_failed : fill(words.hubv2_branch_failed, of));
    }
  }, [alarm]);
  const asked = useCallback((parent) => out.current.has(parent), []);
  const open = useCallback((id) => {
    const { commit, read, treeRef: tree } = latest.current;
    if (isExpanded(tree.current, id) || out.current.has(id)) {
      return Promise.resolve();
    }
    if (hasBranch(tree.current, id)) {
      commit((current) => setExpanded(current, id, true));
      return Promise.resolve();
    }
    out.current.add(id);
    setOpening((current) => [...current, id]);
    alarm("");
    return track("children", read(id, false)).then((page) => commit((current) => setExpanded(insertChildren(current, id, page), id, true))).catch((error) => lose(id, true, error)).finally(() => {
      out.current.delete(id);
      setOpening((current) => current.filter((other) => other !== id));
    });
  }, [alarm, lose]);
  const next = useCallback((parent, stays = () => false) => {
    const { commit, read, treeRef: tree } = latest.current;
    if (out.current.has(parent)) {
      return Promise.resolve(null);
    }
    out.current.add(parent);
    setPaging((current) => [...current, parent]);
    alarm("");
    return track("children", read(parent, true)).then((page) => {
      const stayed = stays();
      const before = new Set(tree.current.branches[parent]?.ids ?? []);
      commit((current) => insertChildren(current, parent, page, true));
      return stayed ? page.items.find((item) => !before.has(item.id))?.id ?? null : null;
    }).catch((error) => {
      lose(parent, isExpanded(tree.current, parent), error);
      return null;
    }).finally(() => {
      out.current.delete(parent);
      setPaging((current) => current.filter((other) => other !== parent));
    });
  }, [alarm, lose]);
  const miss = useCallback((parent) => lose(parent, true, null), [lose]);
  const waiting = /* @__PURE__ */ __name(() => {
    const id = opening.at(-1);
    if (id !== void 0) {
      return fill(labels.hubv2_branch_opening, nameOf(id));
    }
    const parent = paging.at(-1);
    if (parent === void 0) {
      return "";
    }
    const remaining = hasBranch(treeRef.current, parent) ? 1 : 0;
    return moreWords(labels, { remaining, failed: false, of: nameOf(parent) }, true, 1).line;
  }, "waiting");
  return {
    opening,
    paging,
    said: useSlowly(waiting()),
    asked,
    open,
    next,
    miss,
    // What was lost may be read or closed since, by other ways than these.
    lost: host.tree.failed.length > 0 ? lost : ""
  };
}, "useBranches");
export {
  useBranches
};
//# sourceMappingURL=usebranches.dev.js.map
