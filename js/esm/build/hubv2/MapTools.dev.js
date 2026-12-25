var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The map's own toolbar: zoom, fit, the overview map, and with the map alone "Expand all" and "Collapse all" (toolgroups.ts says
 * what it holds).
 *
 * One Tab stop, right after the map's, with the arrows between its buttons (toolbarkeys.ts). It hears the map's view and keeps
 * the whole per cent alone, so a pan draws nothing here again.
 *
 * @module     local_dimensions/hubv2/MapTools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment, useEffect, useRef, useState } from "react";
import { mapTools } from "./toolgroups";
import { toolbarKey } from "./toolbarkeys";
const usePercent = /* @__PURE__ */ __name((read, subscribe) => {
  const [percent, setPercent] = useState(() => Math.round(read().zoom * 100));
  useEffect(() => {
    const take = /* @__PURE__ */ __name((viewport) => setPercent(Math.round(viewport.zoom * 100)), "take");
    take(read());
    return subscribe(take);
  }, [read, subscribe]);
  return percent;
}, "usePercent");
const MapTools = /* @__PURE__ */ __name(({ labels, rtl, facts, read, subscribe, onRun }) => {
  const percent = usePercent(read, subscribe);
  const [stop, setStop] = useState("zoomout");
  const buttons = useRef({});
  const groups = mapTools(labels, { ...facts, percent });
  const tools = groups.flat();
  const active = Math.max(0, tools.findIndex((tool) => tool.id === stop));
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    const next = toolbarKey(tools.length, active, event, rtl);
    if (next !== null) {
      event.preventDefault();
      event.stopPropagation();
      buttons.current[tools[next].id]?.focus();
    }
  }, "onKeyDown");
  const button = /* @__PURE__ */ __name((tool) => /* @__PURE__ */ jsxDEV(
    "button",
    {
      ref: (element) => {
        buttons.current[tool.id] = element;
      },
      type: "button",
      className: tool.text === void 0 ? "local-dimensions-hubv2-iconbtn local-dimensions-tip" : "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-percent local-dimensions-tip",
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
      children: tool.text ?? /* @__PURE__ */ jsxDEV("i", { className: `fa ${tool.icon}`, "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MapTools.tsx",
        lineNumber: 128,
        columnNumber: 27
      })
    },
    tool.id,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapTools.tsx",
      lineNumber: 107,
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
          lineNumber: 137,
          columnNumber: 34
        }) : null,
        group.map(button)
      ] }, group[0].id, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/MapTools.tsx",
        lineNumber: 136,
        columnNumber: 17
      }))
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/MapTools.tsx",
      lineNumber: 133,
      columnNumber: 9
    }
  );
}, "MapTools");
var MapTools_default = MapTools;
export {
  MapTools_default as default
};
//# sourceMappingURL=MapTools.dev.js.map
