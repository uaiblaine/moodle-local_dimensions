var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * The relations' lines on the map: which are drawn, where, and the one that is open.
 *
 * What is drawn is worked out from the tree, the structure's answer and the current competency's own list (relationlines.ts); it
 * says so here once, in three steps that are each kept while what they are made from is the same: the pointer, an open line or a
 * card that is picked works none of them out again.
 *
 * A line that is open is known by its key. When nothing draws it any more (a branch opened, the relation is gone, another
 * competency is current) it closes by itself.
 *
 * @module     local_dimensions/hubv2/uselines
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LINES_MAX, crowdOf, lineEdges, linesOf, loneLine, pairsShown, placeLines, relationLines } from "./relationlines";
import { ancestors } from "./tree";
const useLines = /* @__PURE__ */ __name((facts) => {
  const {
    drawnmap,
    tree,
    drawn,
    index,
    lens,
    first = null,
    hidden = false,
    network = null,
    current,
    related,
    boxes,
    rtl,
    out
  } = facts;
  const [asked, setAsked] = useState(null);
  const relatedpaths = useMemo(() => new Map((related ?? []).map((item) => [item.id, item.pathids])), [related]);
  const above = useCallback((id) => tree.nodes[id] ? ancestors(tree, id) : relatedpaths.get(id) ?? index?.paths.get(id) ?? null, [tree, relatedpaths, index]);
  const joined = useMemo(() => relationLines(!drawnmap || hidden ? [] : network ?? pairsShown({
    all: index?.pairs ?? null,
    lens,
    first,
    current,
    related: related?.map((item) => item.id) ?? null
  }), { drawn, above }), [drawnmap, hidden, network, drawn, index, lens, first, current, related, above]);
  const lines = useMemo(() => placeLines(joined, boxes, rtl), [joined, boxes, rtl]);
  const [edges, crowd] = useMemo(() => {
    const looks = { current, first, out };
    return [lineEdges(lines, looks), crowdOf(lines, looks)];
  }, [lines, current, first, out]);
  const lone = asked?.pair;
  const alone = useMemo(() => lone && !drawnmap ? loneLine(lone) : void 0, [lone, drawnmap]);
  const line = asked === null ? void 0 : alone ?? lines.find(({ key }) => key === asked.key);
  const round = useMemo(() => {
    const keys = new Set(asked?.among);
    return keys.size > 1 ? lines.filter(({ key }) => keys.has(key)) : [];
  }, [asked, lines]);
  const open = asked && line ? { ...asked, line, index: asked.among.indexOf(asked.key), round } : null;
  const opened = useRef(0);
  const latest = useRef({ lines, open });
  latest.current = { lines, open };
  const lost = asked !== null && open === null;
  useEffect(() => {
    if (lost) {
      setAsked(null);
    }
  }, [lost]);
  return {
    lines,
    edges,
    crowd,
    open,
    above,
    crowded: lines.length > LINES_MAX,
    /**
     * Whether a line is open.
     *
     * @returns {boolean} Whether one is.
     */
    active: /* @__PURE__ */ __name(() => latest.current.open !== null, "active"),
    /**
     * Open the first of several.
     *
     * @param {Array} keys The lines.
     * @param {object|null} from Where it is opened from by a key.
     * @param {Array} pair The two it was asked for by.
     * @returns {void}
     */
    show: /* @__PURE__ */ __name((keys, from, pair) => setAsked(keys.length > 0 ? { key: keys[0], among: keys, from, serial: ++opened.current, pair } : null), "show"),
    /**
     * The lines of a competency's relations.
     *
     * @param {number} id The competency.
     * @returns {Array} The lines' keys.
     */
    of: /* @__PURE__ */ __name((id) => linesOf(id, latest.current.lines), "of"),
    /**
     * Go on to the next one.
     *
     * @returns {void}
     */
    next: /* @__PURE__ */ __name(() => setAsked((now) => {
      const among = now?.among.filter((key) => latest.current.lines.some((other) => other.key === key)) ?? [];
      return now && among.length > 0 ? { ...now, among, key: among[(among.indexOf(now.key) + 1) % among.length] } : now;
    }), "next"),
    /**
     * Close it.
     *
     * @returns {void}
     */
    close: /* @__PURE__ */ __name(() => setAsked(null), "close")
  };
}, "useLines");
export {
  useLines
};
//# sourceMappingURL=uselines.dev.js.map
