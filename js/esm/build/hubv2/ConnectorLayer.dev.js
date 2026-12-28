var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The line somebody draws from one card to another while a press links two, over the map: the line, what its end is on, and in
 * words what letting go does. Dash, end and words tell one from another beside the colour. One that would give a card its parent
 * is drawn with corners, as the hierarchy is.
 *
 * It says nothing to assistive technology: whoever draws it sees it, and the two presses and the search are the ways of who does
 * not. useconnector.ts places it.
 *
 * @module     local_dimensions/hubv2/ConnectorLayer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useLayoutEffect, useState } from "react";
import { aimWords } from "./linkmode";
const LOOKS = {
  none: "local-dimensions-hubv2-connector",
  ok: "local-dimensions-hubv2-connector local-dimensions-hubv2-connector--ok",
  related: "local-dimensions-hubv2-connector local-dimensions-hubv2-connector--related",
  refused: "local-dimensions-hubv2-connector local-dimensions-hubv2-connector--refused"
};
const lookOf = /* @__PURE__ */ __name((aim) => {
  if (aim.kind !== "card") {
    return "none";
  }
  const { kind } = aim.verdict;
  return kind === "refused" || kind === "related" ? kind : "ok";
}, "lookOf");
const wordsOf = /* @__PURE__ */ __name(({ labels, kind, aim, nameOf }) => {
  if (aim.kind === "card") {
    return aimWords(labels, kind, aim.verdict, { id: aim.id, name: nameOf(aim.id) }, true);
  }
  return aim.kind === "ground" ? labels[kind === "parent" ? "hubv2_aim_places" : "hubv2_aim_search"] : "";
}, "wordsOf");
const ConnectorLayer = /* @__PURE__ */ __name((props) => {
  const { aim, rests, layerRef, place, subscribe, positions, children } = props;
  const [end, setEnd] = useState(null);
  const [look, words] = [lookOf(aim), wordsOf(props)];
  useLayoutEffect(place, [place, positions, words, rests]);
  useLayoutEffect(() => subscribe(place), [subscribe, place]);
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("div", { ref: layerRef, className: LOOKS[look], "data-region": "link-line", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsxDEV("svg", { children: [
        /* @__PURE__ */ jsxDEV("line", {}, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ConnectorLayer.tsx",
          lineNumber: 109,
          columnNumber: 22
        }),
        /* @__PURE__ */ jsxDEV("path", {}, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ConnectorLayer.tsx",
          lineNumber: 109,
          columnNumber: 30
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ConnectorLayer.tsx",
        lineNumber: 109,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("span", { ref: setEnd, className: "local-dimensions-hubv2-connector-end", children: look === "refused" ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ConnectorLayer.tsx",
        lineNumber: 111,
        columnNumber: 43
      }) : null }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ConnectorLayer.tsx",
        lineNumber: 110,
        columnNumber: 17
      }),
      words && !rests ? /* @__PURE__ */ jsxDEV("div", { className: look === "refused" ? "local-dimensions-hubv2-dragwords local-dimensions-hubv2-dragwords--refused" : "local-dimensions-hubv2-dragwords", children: words }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ConnectorLayer.tsx",
        lineNumber: 114,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ConnectorLayer.tsx",
      lineNumber: 108,
      columnNumber: 13
    }),
    rests && end ? children?.(end) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ConnectorLayer.tsx",
    lineNumber: 107,
    columnNumber: 9
  });
}, "ConnectorLayer");
var ConnectorLayer_default = ConnectorLayer;
export {
  ConnectorLayer_default as default
};
//# sourceMappingURL=ConnectorLayer.dev.js.map
