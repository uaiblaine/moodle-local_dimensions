var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * How the map is arranged, a button of its toolbar that opens the menu of the ways, and of what is done to the whole tree.
 *
 * It is one stop of the toolbar's walk (MapTools.tsx), which says what it is called and draws; Enter, Space, Down and Up open the
 * menu on the way in force. Every choice closes it and gives the focus back to the button, whose name is the new one's by then.
 * With nothing to arrange it stays where it is and opens nothing.
 *
 * @module     local_dimensions/hubv2/ArrangeButton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { iconClass } from "./commands";
import Menu from "./Menu";
import { arrangeGroups } from "./viewmenu";
const ArrangeButton = /* @__PURE__ */ __name(({ labels, rtl, tool, menu, stop, keep, onFocus }) => {
  const { items, asked, mac, onRun } = menu;
  const [open, setOpen] = useState(false);
  const [back, setBack] = useState(false);
  const button = useRef(null);
  const { disabled } = tool;
  useEffect(() => {
    if (asked || disabled) {
      setOpen(false);
    }
  }, [asked, disabled]);
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (!open && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      setOpen(!disabled);
    }
  }, "onKeyDown");
  const close = /* @__PURE__ */ __name((outside) => {
    setOpen(false);
    if (!outside) {
      setBack(true);
      button.current?.focus();
    }
  }, "close");
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: (element) => {
          button.current = element;
          keep(element);
        },
        type: "button",
        className: tool.word === void 0 ? "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-arrange local-dimensions-tip" : "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-worded local-dimensions-tip",
        "data-tool": tool.id,
        "data-dim-tip": tool.tip,
        "aria-label": tool.name,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-disabled": disabled ? true : void 0,
        "data-back": back ? true : void 0,
        tabIndex: stop ? 0 : -1,
        onFocus,
        onBlur: () => setBack(false),
        onClick: () => open ? close(false) : setOpen(!disabled),
        onKeyDown,
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: iconClass(tool), "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ArrangeButton.tsx",
            lineNumber: 131,
            columnNumber: 17
          }),
          tool.word === void 0 ? null : /* @__PURE__ */ jsxDEV("span", { children: tool.word }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ArrangeButton.tsx",
            lineNumber: 132,
            columnNumber: 51
          }),
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ArrangeButton.tsx",
            lineNumber: 133,
            columnNumber: 17
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ArrangeButton.tsx",
        lineNumber: 109,
        columnNumber: 13
      }
    ),
    open && button.current ? /* @__PURE__ */ jsxDEV(
      Menu,
      {
        name: "arrange",
        label: labels.hubv2_arrange,
        items,
        groups: arrangeGroups(labels),
        anchor: button.current,
        pane: null,
        rtl,
        mac,
        onRun: (id) => {
          close(false);
          onRun(id);
        },
        onClose: close
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ArrangeButton.tsx",
        lineNumber: 136,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ArrangeButton.tsx",
    lineNumber: 108,
    columnNumber: 9
  });
}, "ArrangeButton");
var ArrangeButton_default = ArrangeButton;
export {
  ArrangeButton_default as default
};
//# sourceMappingURL=ArrangeButton.dev.js.map
