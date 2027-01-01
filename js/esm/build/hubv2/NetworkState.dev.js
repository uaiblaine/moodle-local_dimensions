var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * What stands in the middle of the map where the network of relations has no card: that nobody is related, with the way to relate
 * two; that the relations are being read; or that they could not be, with what asks again. In the last two nobody says "none".
 *
 * What is waited for is drawn once the wait is long enough to be told of (useslowly.ts), and said by the workspace.
 *
 * @module     local_dimensions/hubv2/NetworkState
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const ICONS = {
  lost: ["local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning", "fa fa-triangle-exclamation"],
  none: ["local-dimensions-hubv2-oempty-icon", "fa fa-circle-nodes"]
};
const NetworkState = /* @__PURE__ */ __name(({ labels, stage, words, onRelate, onRetry, place }) => {
  if (stage === "reading") {
    return words === "" ? null : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-networkstate", "data-region": "network-state", "data-stage": stage, "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "spinner-border" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/NetworkState.tsx",
        lineNumber: 60,
        columnNumber: 21
      }),
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-text", children: words }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/NetworkState.tsx",
        lineNumber: 61,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/NetworkState.tsx",
      lineNumber: 59,
      columnNumber: 17
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/NetworkState.tsx",
      lineNumber: 58,
      columnNumber: 13
    });
  }
  const [ground, icon] = ICONS[stage];
  const act = stage === "none" ? onRelate : onRetry;
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-networkstate", "data-region": "network-state", "data-stage": stage, children: /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", children: [
    /* @__PURE__ */ jsxDEV("span", { className: ground, "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: icon }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/NetworkState.tsx",
      lineNumber: 71,
      columnNumber: 61
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/NetworkState.tsx",
      lineNumber: 71,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-title", tabIndex: -1, ref: act ? void 0 : place, children: words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/NetworkState.tsx",
      lineNumber: 72,
      columnNumber: 17
    }),
    act ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: stage === "none" ? "btn btn-primary" : "btn btn-outline-secondary",
        ref: place,
        onClick: act,
        children: stage === "none" ? labels.hubv2_network_relate : labels.hubv2_insights_retry
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/NetworkState.tsx",
        lineNumber: 77,
        columnNumber: 21
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/NetworkState.tsx",
    lineNumber: 70,
    columnNumber: 13
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/NetworkState.tsx",
    lineNumber: 69,
    columnNumber: 9
  });
}, "NetworkState");
var NetworkState_default = NetworkState;
export {
  NetworkState_default as default
};
//# sourceMappingURL=NetworkState.dev.js.map
