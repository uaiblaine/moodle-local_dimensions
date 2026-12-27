var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The tabs of a window, one for each list it has: one stop for the Tab key, where the arrows, Home and End go from tab to tab and
 * choose (the Design System's underline tabs, tabs.md).
 *
 * @module     local_dimensions/hubv2/Tabs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const CHOSEN_TAB = '[role="tab"][aria-selected="true"]';
const Tabs = /* @__PURE__ */ __name(({ id, label, tabs, chosen, rtl, panelOf, onChoose }) => {
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    const at = tabs.findIndex(({ key }) => key === chosen);
    const count = tabs.length;
    const places = {
      Home: 0,
      End: count - 1,
      [rtl ? "ArrowLeft" : "ArrowRight"]: (at + 1) % count,
      [rtl ? "ArrowRight" : "ArrowLeft"]: (at + count - 1) % count
    };
    const to = places[event.key];
    if (to === void 0) {
      return;
    }
    event.preventDefault();
    onChoose(tabs[to].key);
    const tab = event.currentTarget.querySelectorAll('[role="tab"]')[to];
    tab.focus();
    tab.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, "onKeyDown");
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-usetabs", role: "tablist", "aria-label": label, onKeyDown, children: tabs.map(({ key, label: words, count }) => /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      role: "tab",
      id: `${id}-${key}`,
      "aria-selected": key === chosen,
      "aria-controls": panelOf(key),
      tabIndex: key === chosen ? 0 : -1,
      className: "local-dimensions-hubv2-usetab",
      onClick: () => onChoose(key),
      children: [
        words,
        count === void 0 ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-usetab-count", children: [
          " ",
          count
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Tabs.tsx",
          lineNumber: 86,
          columnNumber: 51
        })
      ]
    },
    key,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Tabs.tsx",
      lineNumber: 82,
      columnNumber: 17
    }
  )) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Tabs.tsx",
    lineNumber: 80,
    columnNumber: 9
  });
}, "Tabs");
var Tabs_default = Tabs;
export {
  CHOSEN_TAB,
  Tabs_default as default
};
//# sourceMappingURL=Tabs.dev.js.map
