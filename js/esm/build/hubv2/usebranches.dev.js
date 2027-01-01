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
 * What the board lost is noted here and not in the tree, which would open the branch for it, and go on asking for one that
 * somebody closed: `adrift`, until that page has come. Whatever a press lost there is noted so before anybody else may read the
 * branch, or the board, which waits for its turn, would take it for one that nobody asked for yet.
 *
 * Whoever reads a branch, these and what reads the way to a competency (load()), goes by one ledger (readledger.ts).
 *
 * @module     local_dimensions/hubv2/usebranches
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useMemo, useRef, useState } from "react";
import { isRefusal } from "./moves";
import { moreWords } from "./morewords";
import { track } from "./pending";
import { readLedger } from "./readledger";
import { fill } from "./strings";
import { ROOT, failBranch, hasBranch, insertChildren, isExpanded, joinPage, setExpanded } from "./tree";
import { useAnnouncer } from "./useannouncer";
import { useSlowly } from "./useslowly";
const readOf = /* @__PURE__ */ __name((tree, parent) => tree.branches[parent]?.ids.length ?? null, "readOf");
const cameAnyway = /* @__PURE__ */ __name((tree, { parent, had }) => {
  const branch = tree.branches[parent];
  return branch !== void 0 && (had === null || branch.ids.length > had || !branch.stale && branch.ids.length >= branch.total);
}, "cameAnyway");
const isAdrift = /* @__PURE__ */ __name((tree, asked) => (asked.parent === ROOT || tree.nodes[asked.parent] !== void 0) && !cameAnyway(tree, asked), "isAdrift");
const adriftIn = /* @__PURE__ */ __name((tree, lost) => new Set(lost.filter((one) => isAdrift(tree, one)).map(({ parent }) => parent)), "adriftIn");
const useBranches = /* @__PURE__ */ __name((host) => {
  const { labels, rootname, treeRef } = host;
  const latest = useRef(host);
  latest.current = host;
  const [opening, setOpening] = useState([]);
  const [paging, setPaging] = useState([]);
  const out = useRef(/* @__PURE__ */ new Set());
  const [ledger] = useState(readLedger);
  const strandedRef = useRef([]);
  const [stranded, setStranded] = useState([]);
  const { words: lost, announce: alarm } = useAnnouncer();
  const nameOf = /* @__PURE__ */ __name((parent) => parent === ROOT ? rootname : treeRef.current.nodes[parent]?.shortname ?? "", "nameOf");
  const tellLost = useCallback((parents) => {
    const { treeRef: tree, labels: words, rootname: root } = latest.current;
    const [first, ...others] = parents;
    if (first === void 0) {
      return;
    }
    if (others.length > 0) {
      alarm(fill(words.hubv2_branches_failed, String(others.length + 1)));
      return;
    }
    const of = first === ROOT ? root : tree.current.nodes[first].shortname;
    alarm(hasBranch(tree.current, first) ? words.hubv2_more_failed : fill(words.hubv2_branch_failed, of));
  }, [alarm]);
  const miss = useCallback((asked2) => {
    const { commit, treeRef: tree } = latest.current;
    const lost2 = asked2.filter((one) => !cameAnyway(tree.current, one));
    commit((current) => asked2.reduce((next2, one) => lost2.includes(one) ? failBranch(next2, one.parent) : setExpanded(next2, one.parent, true), current));
    tellLost(lost2.map(({ parent }) => parent).filter((parent) => tree.current.failed.includes(parent)));
  }, [tellLost]);
  const note = useCallback((lost2) => {
    const { current: tree } = latest.current.treeRef;
    strandedRef.current = [...strandedRef.current.filter((one) => isAdrift(tree, one) && !lost2.some(({ parent }) => parent === one.parent)), ...lost2];
    setStranded(strandedRef.current);
  }, []);
  const orNote = useCallback((asked2, read2) => read2().catch((error) => {
    if (latest.current.onboard?.(asked2.parent)) {
      note([asked2]);
    }
    throw error;
  }), [note]);
  const strand = useCallback((asked2) => {
    const { current: tree } = latest.current.treeRef;
    const lost2 = asked2.filter((one) => isAdrift(tree, one));
    note(lost2);
    tellLost(lost2.map(({ parent }) => parent));
  }, [note, tellLost]);
  const lose = useCallback((asked2, wanted, error) => {
    if (isRefusal(error)) {
      throw error;
    }
    if (wanted) {
      miss([asked2]);
    } else if (latest.current.onboard?.(asked2.parent)) {
      strand([asked2]);
    }
  }, [miss, strand]);
  const asked = useCallback((parent) => out.current.has(parent), []);
  const begin = useCallback((id, opens) => {
    const { commit, read: ask, treeRef: tree } = latest.current;
    const asWanted = /* @__PURE__ */ __name((current) => opens ? setExpanded(current, id, true) : current, "asWanted");
    out.current.add(id);
    setOpening((current) => [...current, id]);
    alarm("");
    return track("children", ledger.ask(id, () => hasBranch(tree.current, id), () => orNote({ parent: id, had: null }, () => ask(id, false).then((page) => commit((current) => asWanted(joinPage(current, id, page, 0))))))).then(() => commit(asWanted)).catch((error) => lose({ parent: id, had: null }, opens, error)).finally(() => {
      out.current.delete(id);
      setOpening((current) => current.filter((other) => other !== id));
    });
  }, [alarm, ledger, lose, orNote]);
  const read = useCallback((id) => hasBranch(latest.current.treeRef.current, id) || out.current.has(id) ? Promise.resolve() : begin(id, false), [begin]);
  const load = useCallback((parent, append) => {
    const { commit, read: ask, treeRef: tree } = latest.current;
    const had = readOf(tree.current, parent);
    const there = /* @__PURE__ */ __name(() => append ? (readOf(tree.current, parent) ?? 0) > (had ?? 0) : hasBranch(tree.current, parent), "there");
    return ledger.ask(parent, there, async () => {
      const from = append ? readOf(tree.current, parent) ?? 0 : 0;
      const page = await ask(parent, append);
      commit((current) => joinPage(current, parent, page, from));
    });
  }, [ledger]);
  const next = useCallback((parent, stays = () => false) => {
    const { commit, read: ask, treeRef: tree } = latest.current;
    if (out.current.has(parent)) {
      return Promise.resolve(null);
    }
    const had = readOf(tree.current, parent);
    const before = new Set(tree.current.branches[parent]?.ids ?? []);
    let stayed = null;
    out.current.add(parent);
    setPaging((current) => [...current, parent]);
    alarm("");
    return track("children", ledger.ask(
      parent,
      () => (readOf(tree.current, parent) ?? -1) > (had ?? -1),
      () => orNote({ parent, had }, async () => {
        const isstale = tree.current.branches[parent]?.stale === true;
        const page = await (isstale ? latest.current.again(parent, (had ?? 0) + 1) : ask(parent, true));
        stayed = stays();
        commit((current) => insertChildren(current, parent, page, !isstale));
      })
    )).then(() => {
      const first = tree.current.branches[parent]?.ids.find((id) => !before.has(id)) ?? null;
      return stayed ?? stays() ? first : null;
    }).catch((error) => {
      lose({ parent, had }, isExpanded(tree.current, parent), error);
      return null;
    }).finally(() => {
      out.current.delete(parent);
      setPaging((current) => current.filter((other) => other !== parent));
    });
  }, [alarm, ledger, lose, orNote]);
  const open = useCallback((id) => {
    const { commit, treeRef: tree } = latest.current;
    if (isExpanded(tree.current, id) || out.current.has(id)) {
      return Promise.resolve();
    }
    if (hasBranch(tree.current, id)) {
      commit((current) => setExpanded(current, id, true));
      return tree.current.branches[id].stale ? next(id).then(() => void 0) : Promise.resolve();
    }
    return begin(id, true);
  }, [begin, next]);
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
  const adrift = useMemo(() => adriftIn(host.tree, stranded), [stranded, host.tree]);
  const adriftNow = useCallback(() => adriftIn(latest.current.treeRef.current, strandedRef.current), []);
  return {
    opening,
    paging,
    said: useSlowly(waiting()),
    asked,
    open,
    next,
    miss,
    read,
    load,
    strand,
    adrift,
    adriftNow,
    ledger,
    // What was lost may be read or closed since, by other ways than these.
    lost: host.tree.failed.length > 0 || adrift.size > 0 ? lost : ""
  };
}, "useBranches");
export {
  readOf,
  useBranches
};
//# sourceMappingURL=usebranches.dev.js.map
