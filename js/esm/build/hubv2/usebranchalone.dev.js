var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * One branch alone on the map over time: how it comes, every way it ends, what is told of that with the way back, and what it takes
 * to keep it there while its competency is read again.
 *
 * The tree beside is never touched for it. Its children are read by this, whatever the tree has open. A competency the tree lacks
 * is no reason to end it: a move takes it out and puts it back, and somebody else may have moved it. So the server is asked where
 * it is, and it ends only when the answer is that it is not there.
 *
 * @module     local_dimensions/hubv2/usebranchalone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { notifyError } from "./amd";
import { leftWords } from "./branchwords";
import { competencyKey } from "./graph";
import { track } from "./pending";
import { fill } from "./strings";
import { ROOT, hasBranch, isWithin } from "./tree";
import { useAnnouncer } from "./useannouncer";
import { useWentOn } from "./usewenton";
const STOP = "stop";
const useBranchAlone = /* @__PURE__ */ __name((facts, host) => {
  const { view, tree, selected, adrift, carried, restored, drawn } = facts;
  const { only } = view;
  const latest = useRef(facts);
  latest.current = facts;
  const { words: said, announce } = useAnnouncer();
  const [left, setLeft] = useState(null);
  const leftRef = useRef(left);
  const named = useRef(carried);
  if (only !== null && tree.nodes[only]) {
    named.current = { id: only, name: tree.nodes[only].shortname };
  }
  const name = only !== null && named.current?.id === only ? named.current.name : "";
  const [lost, setLost] = useState(false);
  const [tries, setTries] = useState(0);
  const owed = useRef(null);
  const tell = useCallback((next) => {
    leftRef.current = next;
    setLeft(next);
    if (next) {
      announce(leftWords(latest.current.labels, next).text);
    }
  }, [announce]);
  const end = useCallback((how, whom, next) => {
    const { view: now, show } = latest.current;
    if (now.only === null) {
      return;
    }
    host.current?.settle();
    setLost(false);
    host.current?.reach();
    show(next ?? { ...now, only: null });
    tell({ how, id: now.only, name: named.current?.name ?? "", view: now, whom });
  }, [host, tell]);
  const enter = useCallback((id, next) => {
    const { view: now, show, selected: current, treeRef: { current: known }, labels: words } = latest.current;
    const at = host.current;
    if (!at) {
      return;
    }
    named.current = { id, name: known.nodes[id]?.shortname ?? named.current?.name ?? "" };
    at.settle();
    setLost(false);
    tell(null);
    show({ ...next ?? now, only: id });
    announce(fill(words.hubv2_branch_only, named.current.name));
    const stays = current !== null && isWithin(known, current, id);
    if (known.nodes[id] && !stays) {
      at.choose(id);
    }
    owed.current = competencyKey(next && stays ? current : id);
    at.draw();
  }, [announce, host, tell]);
  const leave = useCallback((focus) => {
    const { only: id } = latest.current.view;
    end("left", "");
    owed.current = focus === "card" && id !== null ? competencyKey(id) : null;
  }, [end]);
  const leaveFor = useCallback((how, whom, next) => {
    const { view: now, show } = latest.current;
    host.current?.settle();
    setLost(false);
    host.current?.reach();
    show(next);
    tell({
      how,
      id: now.only,
      name: now.only === null ? "" : named.current?.name ?? "",
      view: now,
      whom,
      to: next.arrangement
    });
  }, [host, tell]);
  const led = useCallback((next, id, why) => {
    const whom = id === ROOT ? "" : host.current?.nameOf(id) ?? "";
    if (why.includes("network")) {
      leaveFor(why.includes("branch") ? "both" : "network", whom, next);
    } else if (why.includes("branch")) {
      end("led", whom, next);
    } else {
      latest.current.show(next);
    }
  }, [end, leaveFor, host]);
  const gone = useCallback((ids) => {
    const { view: { only: id }, treeRef: { current: known } } = latest.current;
    if (id !== null && ids.some((other) => isWithin(known, id, other))) {
      end("gone", "");
    }
  }, [end]);
  const absent = only !== null && (carried === null || restored) && !tree.nodes[only];
  useEffect(() => {
    if (!absent || only === null) {
      return void 0;
    }
    let wanted = true;
    const has = /* @__PURE__ */ __name(() => latest.current.treeRef.current.nodes[only] !== void 0, "has");
    setLost(false);
    track("branchalone", (async () => {
      const at = host.current;
      const pathids = await at.find(only);
      if (!wanted || has()) {
        return;
      }
      if (pathids === null) {
        end("gone", "");
        return;
      }
      await at.path(only, pathids);
      if (wanted && !has()) {
        await at.reload(pathids.at(-1) ?? ROOT);
      }
    })()).catch(() => void 0).finally(() => {
      if (wanted) {
        setLost(!has());
      }
    });
    return () => {
      wanted = false;
    };
  }, [absent, only, tries, end, host]);
  const unread = only !== null && !!tree.nodes[only]?.haschildren && !hasBranch(tree, only) && !tree.failed.includes(only) && !adrift.has(only);
  useEffect(() => {
    if (!unread || only === null) {
      return;
    }
    host.current?.read(only).catch((error) => {
      host.current?.strand(only);
      throw error;
    }).catch(notifyError);
  }, [unread, only, host]);
  const told = only !== null && view.arrangement !== "network" && tree.nodes[only];
  const outside = told && selected !== null && !isWithin(tree, selected, only) ? tree.nodes[selected]?.shortname ?? "" : "";
  useEffect(() => {
    if (outside !== "") {
      announce(fill(latest.current.labels.hubv2_branch_nothere, outside));
    }
  }, [outside, selected, announce]);
  const again = useCallback(() => {
    const before = leftRef.current;
    if (before && before.view.arrangement === "network") {
      const { view: now, labels: words } = latest.current;
      host.current?.settle();
      named.current = before.id === null ? named.current : { id: before.id, name: before.name };
      latest.current.show(before.view);
      tell(null);
      if (before.view.only !== now.only) {
        announce(fill(words.hubv2_branch_only, before.name));
      }
      owed.current = STOP;
      host.current?.draw();
    } else if (before && before.id !== null) {
      enter(before.id, before.view);
    }
  }, [enter, host, tell, announce]);
  return {
    on: drawn && only !== null,
    name,
    lost: lost && absent,
    outside,
    left,
    said,
    owed,
    enter,
    leave,
    led,
    gone,
    again,
    leaveFor: useCallback((target) => end("led", target), [end]),
    leaveNetwork: useCallback((kept) => leaveFor("parent", "", { arrangement: kept, only: latest.current.view.only }), [leaveFor]),
    close: useCallback(() => tell(null), [tell]),
    retry: useCallback(() => setTries((count) => count + 1), [])
  };
}, "useBranchAlone");
const useNoParents = /* @__PURE__ */ __name((on, kept, leave) => {
  useEffect(() => {
    if (on) {
      leave(kept);
    }
  }, [on, kept, leave]);
}, "useNoParents");
const useOwedFocus = /* @__PURE__ */ __name((owed, drawn, boxes, focus, stop = () => null) => {
  useEffect(() => {
    const asked = owed.current;
    const key = asked !== null && !boxes[asked] ? stop(asked) : asked;
    if (key !== null && drawn && boxes[key]) {
      owed.current = null;
      focus(key);
    }
  });
  useWentOn(() => owed.current !== null, () => {
    owed.current = null;
  });
}, "useOwedFocus");
export {
  STOP,
  useBranchAlone,
  useNoParents,
  useOwedFocus
};
//# sourceMappingURL=usebranchalone.dev.js.map
