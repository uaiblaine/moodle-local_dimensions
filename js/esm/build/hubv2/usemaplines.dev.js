var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What the person does with the relations' lines on the map: presses one, walks to it by a key, follows a name, undoes the
 * relation, opens the branches it leads to; and where the focus is after each.
 *
 * Which lines there are is uselines.ts's, what a write becomes userelations.ts's, and the toolbar's look LineTools.tsx's. This
 * wires them to the workspace, which lends what it does to the tree, the selection and the focus.
 *
 * @module     local_dimensions/hubv2/usemaplines
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { load, notifyError } from "./amd";
import { askedFrom, stillAt } from "./focusreturn";
import { withinReach } from "./gestures";
import { FRAMEWORK_ID, competencyKey } from "./graph";
import { escapeHtml } from "./html";
import { drawnSet } from "./lenses";
import { isFull, openEnds } from "./linebranches";
import LineTools, { lineName } from "./LineTools";
import { track } from "./pending";
import { currentFirst, pairName, pairOf } from "./relationlines";
import { getNodes } from "./repository";
import { fill, fillCount } from "./strings";
import { ROOT } from "./tree";
import { useEscape } from "./useescape";
import { showMap } from "./useframing";
import { useLineNames } from "./uselinenames";
import { isGround, linesUnder } from "./uselinepointer";
import { useLines } from "./uselines";
import { useSecondClick } from "./usesecondclick";
const tell = /* @__PURE__ */ __name((words, type) => {
  load("local_dimensions/central/toast").then((toast) => toast.add(escapeHtml(words), { type })).catch(notifyError);
}, "tell");
const cardOf = /* @__PURE__ */ __name(({ pairs, from, to }, current, drawn) => current !== null && drawn.has(current) && pairs.some((pair) => pair.includes(current)) ? competencyKey(current) : [from, to].find((key) => key !== FRAMEWORK_ID) ?? FRAMEWORK_ID, "cardOf");
const useCardAfter = /* @__PURE__ */ __name((boxes, host) => {
  const [card, setCard] = useState(null);
  useEffect(() => {
    if (card === null) {
      return;
    }
    setCard(null);
    if (boxes[card] && host.current?.mayFocus()) {
      host.current.focusCard(card);
    }
  }, [card, boxes, host]);
  return setCard;
}, "useCardAfter");
const isOnItsWay = /* @__PURE__ */ __name(({ status }, host) => status === "loading" || host?.waits?.() === true, "isOnItsWay");
const useWalk = /* @__PURE__ */ __name(({ labels, current, related, canvas, narrow, drawnmap }, lines, host) => {
  const [wanted, setWanted] = useState(null);
  const from = useRef({ had: null, text: "" });
  useEffect(() => {
    if (wanted && !wanted.drew) {
      from.current = askedFrom(document.activeElement);
    }
  }, [wanted]);
  useEffect(() => {
    if (wanted === null || current === wanted.id && isOnItsWay(related, host.current)) {
      return;
    }
    const at = host.current;
    const there = at?.mayFocus() === true || stillAt(from.current, document.activeElement);
    const goes = at !== null && current === wanted.id && there;
    const some = related.status === "ready" && related.items.length > 0;
    if (goes && some && !drawnmap && !wanted.drew) {
      setWanted({ ...wanted, drew: true });
      at.draw("map");
      return;
    }
    if (!goes || wanted.drew && !drawnmap) {
      setWanted(null);
      return;
    }
    const keys = lines.of(wanted.id);
    if (keys.length === 0 && some && at.leadOut?.(related.items.map(({ id }) => id))) {
      setWanted({ ...wanted });
      return;
    }
    setWanted(null);
    if (keys.length > 0) {
      showMap(canvas.current, narrow);
      lines.show(keys, { pane: wanted.pane, key: competencyKey(wanted.id), drew: wanted.drew });
    } else {
      tell(related.status === "failed" ? labels.hubv2_related_failed : fill(labels.hubv2_line_none, at.nameOf(wanted.id)), "info");
    }
  });
  return (id) => setWanted({ id, pane: drawnmap ? host.current?.pane() ?? null : "outline" });
}, "useWalk");
const useRowAfter = /* @__PURE__ */ __name((drawnmap, host) => {
  const [from, setFrom] = useState(null);
  useEffect(() => {
    if (from === null) {
      return;
    }
    setFrom(null);
    if (!drawnmap && host.current?.mayFocus()) {
      host.current.focusItem(from);
    }
  }, [from, drawnmap, host]);
  return (item) => {
    host.current?.draw("outline");
    setFrom(item);
  };
}, "useRowAfter");
const useMapLines = /* @__PURE__ */ __name((facts, host) => {
  const {
    labels,
    rtl,
    drawnmap,
    narrow,
    away,
    stands,
    low,
    others,
    tree,
    drawn,
    index,
    lens,
    first,
    hidden,
    network,
    named,
    current,
    related,
    boxes,
    canmanage,
    canvas,
    pressedat,
    read,
    subscribe,
    relations,
    uses,
    frameworkid
  } = facts;
  const lines = useLines({
    drawnmap,
    tree,
    drawn,
    index,
    current,
    first,
    hidden,
    network,
    boxes,
    rtl,
    lens,
    out: relations.out,
    related: related.status === "ready" ? related.items : null
  });
  const { open, above } = lines;
  const shut = useRef(false);
  const close = /* @__PURE__ */ __name(() => {
    shut.current = true;
    lines.close();
  }, "close");
  const askCard = useCardAfter(boxes, host);
  const walkTo = useWalk(facts, lines, host);
  const goBack = useRowAfter(drawnmap, host);
  const at = /* @__PURE__ */ __name(() => host.current, "at");
  const giveBack = /* @__PURE__ */ __name((from, stays = false) => {
    if (from === null) {
      at().focusMap();
    } else if (from.drew && narrow && !stays) {
      goBack(from);
    } else {
      at().focusItem(from);
    }
  }, "giveBack");
  const leave = /* @__PURE__ */ __name((stays = false) => {
    close();
    giveBack(open?.from ?? null, stays);
  }, "leave");
  useEscape(open !== null, {
    uses,
    ends: {
      /**
       * Close it, with nothing done.
       *
       * @returns {void}
       */
      line: /* @__PURE__ */ __name(() => {
        leave();
        at().left?.();
      }, "line")
    }
  });
  const were = useRef(others);
  const latestClose = useRef(close);
  latestClose.current = close;
  useEffect(() => {
    if (others.some((is, index2) => is && !were.current[index2])) {
      latestClose.current();
    }
    were.current = others;
  });
  const witness = /* @__PURE__ */ __name(() => at().tree().branches[ROOT]?.ids[0] ?? null, "witness");
  const tellGone = /* @__PURE__ */ __name(() => {
    tell(labels.hubv2_reveal_gone, "warning");
    at().gone();
  }, "tellGone");
  const [listed, setListed] = useState([]);
  const names = useLineNames(open?.line.pairs.length === 1 ? open.line.pairs[0] : listed, {
    frameworkid,
    /**
     * A competency as the tree or the current one's list has it.
     *
     * @param {number} id The competency.
     * @returns {object|null} Its name and its ID number, null for one nobody read.
     */
    known: /* @__PURE__ */ __name((id) => {
      const seen = at().tree().nodes[id] ?? named?.(id) ?? related.items.find((item) => item.id === id);
      return seen ? { name: seen.shortname, idnumber: seen.idnumber } : null;
    }, "known"),
    witness,
    /**
     * An end is gone: the line has nothing more to offer.
     *
     * @returns {void}
     */
    onGone: /* @__PURE__ */ __name(() => {
      leave();
      tellGone();
    }, "onGone")
  });
  const claimed = useRef(0);
  const claims = /* @__PURE__ */ __name((serial) => {
    const first2 = serial !== claimed.current;
    claimed.current = serial;
    return first2;
  }, "claims");
  const [untold, setUntold] = useState(false);
  const words = open && lineName(labels, open.line, names);
  const waits = open !== null && words === null;
  useEffect(() => {
    if (waits) {
      setUntold(true);
    } else if (untold) {
      setUntold(false);
      if (words) {
        host.current?.say(words);
      }
    }
  }, [waits, untold, words, host]);
  const had = useRef(null);
  useEffect(() => {
    if (had.current && open === null && document.activeElement === document.body) {
      giveBack(had.current.from, shut.current);
    }
    had.current = open && { from: open.from };
    if (open === null) {
      shut.current = false;
    }
  });
  const press = /* @__PURE__ */ __name((event) => {
    const point = { x: event.clientX, y: event.clientY };
    const box = canvas.current;
    if (!box || !isGround(event.target) || !withinReach(pressedat.current, point)) {
      return false;
    }
    const under = at().picking() ? [] : linesUnder(box, point, read(), lines.lines);
    if (under.length > 0) {
      at().lands();
      at().act();
      lines.show(under, null);
    } else if (open) {
      leave(true);
    }
    return under.length > 0 || open !== null;
  }, "press");
  const readNodes = /* @__PURE__ */ __name((ids) => getNodes(frameworkid, ids), "readNodes");
  const goTo = /* @__PURE__ */ __name((id) => {
    const path = above(id);
    close();
    track("reveal", (path === null ? readNodes([id]).then(([answer]) => answer.found ? answer.pathids ?? [] : null) : Promise.resolve(path)).then((pathids) => at().reveal(id, pathids))).catch(notifyError);
  }, "goTo");
  const undo = /* @__PURE__ */ __name((pair) => {
    const [a, b] = currentFirst(pair, at().selected());
    if (open?.line.pairs.length === 1) {
      leave();
    }
    at().undone?.(pair);
    relations.write({ a, b, on: false }).catch(notifyError);
  }, "undo");
  const openBranches = /* @__PURE__ */ __name((line) => {
    const shown = /* @__PURE__ */ __name(() => at().shown?.() ?? drawnSet(at().tree()), "shown");
    if (isFull(line.pairs, shown().size)) {
      tell(labels.hubv2_line_full, "info");
      return;
    }
    const hung = cardOf(line, at().selected(), drawn);
    leave(true);
    track("uses", openEnds(line.pairs, { tree: at().tree, shown, above, witness, read: readNodes, open: at().open })).then(({ opened, gone, unread }) => {
      askCard(hung);
      if (gone.length > 0) {
        tellGone();
      } else if (unread) {
        tell(labels.hubv2_line_unopened, "warning");
      } else if (opened < line.pairs.length) {
        tell(opened === 0 ? labels.hubv2_line_full : fillCount(labels, "hubv2_line_openedsome", opened), "info");
      }
      return void 0;
    }).catch(notifyError);
  }, "openBranches");
  const pressed = useSecondClick();
  const atfoot = away || !drawnmap;
  const toolbar = open ? /* @__PURE__ */ jsxDEV(
    LineTools,
    {
      labels,
      rtl,
      open,
      names,
      canmanage,
      out: relations.out,
      foot: atfoot,
      stands,
      low,
      boxes,
      canvas,
      read,
      subscribe,
      onGo: goTo,
      onUndo: undo,
      onBranches: () => openBranches(open.line),
      onNext: () => {
        lines.next();
        setUntold(true);
      },
      onList: (pairs) => setListed(pairs.flat()),
      claims,
      onAway: close,
      onPressed: pressed
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/usemaplines.tsx",
      lineNumber: 590,
      columnNumber: 9
    }
  ) : null;
  return {
    lines: lines.lines,
    edges: lines.edges,
    crowded: lines.crowded,
    crowd: lines.crowd,
    open: open?.key ?? null,
    active: lines.active,
    above,
    close,
    press,
    walkTo,
    goTo,
    /**
     * Open the line of two.
     *
     * @param {Array} pair The two.
     * @param {object} from The item it is opened from.
     * @returns {boolean} Whether there is one.
     */
    openPair: /* @__PURE__ */ __name((pair, from) => {
      const two = pairOf(...pair);
      const name = pairName(...two);
      const line = lines.lines.find(({ pairs }) => pairs.some((other) => pairName(...other) === name));
      if (drawnmap && !line) {
        return false;
      }
      if (drawnmap) {
        showMap(canvas.current, narrow);
      }
      lines.show([line?.key ?? name], from, two);
      return true;
    }, "openPair"),
    /**
     * A name read for a line.
     *
     * @param {number} id The competency.
     * @returns {string|null} The name, null for one that was not.
     */
    nameOf: /* @__PURE__ */ __name((id) => names.of(id)?.name ?? null, "nameOf"),
    /**
     * Whether a press on a line opens it.
     *
     * @returns {boolean} Whether it does.
     */
    hears: /* @__PURE__ */ __name(() => !at().picking(), "hears"),
    onmap: atfoot ? null : toolbar,
    atfoot: atfoot ? toolbar : null
  };
}, "useMapLines");
export {
  cardOf,
  useMapLines
};
//# sourceMappingURL=usemaplines.dev.js.map
