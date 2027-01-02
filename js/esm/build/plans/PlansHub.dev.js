var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The workspace of the hub's Learning plans tab: its words first, and meanwhile the frame the page drew (Skeleton.tsx).
 *
 * @module     local_dimensions/plans/PlansHub
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { Boundary, WordsLost } from "../hubv2/Boundary";
import { track } from "../hubv2/pending";
import Skeleton from "../hubv2/Skeleton";
import { stageOf, useFrameFocus } from "../hubv2/useframefocus";
import { loadPlansLabels } from "./strings";
import Workspace from "./Workspace";
const PlansHub = /* @__PURE__ */ __name((props) => {
  const [labels, setLabels] = useState(null);
  const [lost, setLost] = useState(false);
  const [room, setRoom] = useState(0);
  const place = useRef(null);
  const noteFocus = useFrameFocus(place, stageOf(labels !== null, lost));
  useEffect(() => {
    if (place.current?.isConnected) {
      track("strings", loadPlansLabels()).then((words) => {
        noteFocus();
        setRoom(place.current?.clientWidth ?? 0);
        setLabels(words);
        return null;
      }).catch(() => {
        noteFocus();
        setLost(true);
      });
    }
  }, [noteFocus]);
  const { wayout, frame } = props;
  if (!labels) {
    return lost ? /* @__PURE__ */ jsxDEV(WordsLost, { wayout, frame }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlansHub.tsx",
      lineNumber: 67,
      columnNumber: 23
    }) : /* @__PURE__ */ jsxDEV(Skeleton, { wayout, frame, place }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlansHub.tsx",
      lineNumber: 67,
      columnNumber: 69
    });
  }
  return /* @__PURE__ */ jsxDEV(Boundary, { labels, wayout, frame, children: /* @__PURE__ */ jsxDEV(Workspace, { ...props, labels, room }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/PlansHub.tsx",
    lineNumber: 71,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/PlansHub.tsx",
    lineNumber: 70,
    columnNumber: 9
  });
}, "PlansHub");
var PlansHub_default = PlansHub;
export {
  PlansHub_default as default
};
//# sourceMappingURL=PlansHub.dev.js.map
