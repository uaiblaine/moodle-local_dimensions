var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The map's own toolbar: zoom, fit, the overview map, how the map is arranged, and relating two (toolgroups.ts says what it
 * holds). On a narrow workspace it is zoom and fit alone, and fit leads back from the whole tree.
 *
 * One Tab stop, right after the map's, with the arrows between its buttons (toolbarkeys.ts); the menu that one of them opens has
 * its own keys, which React brings here all the same. It hears the map's view and keeps
 * the whole per cent alone, and whether that is the view of the whole tree, so a pan draws nothing here again.
 *
 * @module     local_dimensions/hubv2/MapTools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment, useRef, useState } from "react";
import ArrangeButton from "./ArrangeButton";
import { iconClass } from "./commands";
import { mapTools } from "./toolgroups";
import { toolbarKey } from "./toolbarkeys";
import { useViewValue } from "./useviewvalue";
const percentOf = /* @__PURE__ */ __name((viewport) => Math.round(viewport.zoom * 100), "percentOf");
const looksOf = /* @__PURE__ */ __name(({ text, word }) => {
  if (text !== void 0) {
    return "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-percent local-dimensions-tip";
  }
  return word === void 0 ? "local-dimensions-hubv2-iconbtn local-dimensions-tip" : "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-worded local-dimensions-tip";
}, "looksOf");
const never = /* @__PURE__ */ __name(() => false, "never");
const MapTools = /* @__PURE__ */ __name(({ labels, rtl, facts, read, subscribe, isWhole = never, onRun, arrange }) => {
  const percent = useViewValue(read, subscribe, percentOf);
  const whole = useViewValue(read, subscribe, isWhole);
  const [stop, setStop] = useState("zoomout");
  const buttons = useRef({});
  const groups = mapTools(labels, { ...facts, percent, whole });
  const tools = groups.flat();
  const active = Math.max(0, tools.findIndex((tool) => tool.id === stop));
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (!event.currentTarget.contains(event.target)) {
      return;
    }
    const next = toolbarKey(tools.length, active, event, rtl);
    if (next !== null) {
      event.preventDefault();
      event.stopPropagation();
      buttons.current[tools[next].id]?.focus();
    }
  }, "onKeyDown");
  const button = /* @__PURE__ */ __name((tool) => tool.opens && arrange ? /* @__PURE__ */ jsxDEV(
    ArrangeButton,
    {
      labels,
      rtl,
      tool,
      menu: arrange,
      stop: tools[active].id === tool.id,
      keep: (element) => {
        buttons.current[tool.id] = element;
      },
      onFocus: () => setStop(tool.id)
    },
    tool.id,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapTools.tsx",
      lineNumber: 126,
      columnNumber: 9
    }
  ) : /* @__PURE__ */ jsxDEV(
    "button",
    {
      ref: (element) => {
        buttons.current[tool.id] = element;
      },
      type: "button",
      className: looksOf(tool),
      "data-tool": tool.id,
      "data-dim-tip": tool.tip,
      "aria-label": tool.name,
      "aria-pressed": tool.pressed,
      "aria-disabled": tool.disabled ? true : void 0,
      tabIndex: tools[active].id === tool.id ? 0 : -1,
      onFocus: () => setStop(tool.id),
      onClick: () => {
        if (!tool.disabled) {
          onRun(tool.id);
        }
      },
      children: [
        tool.text ?? /* @__PURE__ */ jsxDEV("i", { className: iconClass(tool), "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MapTools.tsx",
          lineNumber: 152,
          columnNumber: 27
        }),
        tool.word === void 0 ? null : /* @__PURE__ */ jsxDEV("span", { children: tool.word }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MapTools.tsx",
          lineNumber: 153,
          columnNumber: 47
        })
      ]
    },
    tool.id,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapTools.tsx",
      lineNumber: 132,
      columnNumber: 9
    }
  ), "button");
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      className: "local-dimensions-hubv2-maptools",
      role: "toolbar",
      "aria-label": labels.hubv2_a11y_controls,
      onKeyDown,
      children: groups.map((group, index) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
        index > 0 ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-tool-sep", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/MapTools.tsx",
          lineNumber: 162,
          columnNumber: 34
        }) : null,
        group.map(button)
      ] }, group[0].id, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MapTools.tsx",
        lineNumber: 161,
        columnNumber: 17
      }))
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapTools.tsx",
      lineNumber: 158,
      columnNumber: 9
    }
  );
}, "MapTools");
var MapTools_default = MapTools;
export {
  MapTools_default as default
};
//# sourceMappingURL=MapTools.dev.js.map
