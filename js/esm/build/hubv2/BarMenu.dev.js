var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The view options of a narrow workspace: the button at the end of its bar and the menu that hangs from it (viewmenu.ts).
 *
 * A page of the menu takes the place of the one it was opened from, under the same button, since beside it there is no room. It
 * begins with the way back, whose arrow key works from any of its items, and going back puts the focus on the item it came from.
 *
 * It is a layer of the bar's, as the others are: whoever draws the bar knows that it is open, and one of them is at a time.
 *
 * @module     local_dimensions/hubv2/BarMenu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useState } from "react";
import { BAR_TIP } from "./barfit";
import { LENSES, MEASURES } from "./insights";
import Menu from "./Menu";
import { DISPLAY_LABELS, arrangeGroups, lensGroups, viewItems } from "./viewmenu";
const Pages = /* @__PURE__ */ __name(({ facts, offered, rtl, mac, buttonRef, onOpen, run }) => {
  const { labels } = facts;
  const [page, setPage] = useState("top");
  const [from, setFrom] = useState("top");
  const [lenses] = useState(offered);
  const names = {
    top: labels.hubv2_viewmenu,
    lens: labels.hubv2_lens,
    arrange: labels.hubv2_arrange,
    display: labels.managecompetencies_displayoptions
  };
  const out = /* @__PURE__ */ __name(() => {
    setFrom(page);
    setPage("top");
  }, "out");
  const choose = /* @__PURE__ */ __name((id) => {
    if (id === "back") {
      out();
      return;
    }
    if (page === "top" && (id === "lens" || id === "arrange" || id === "display")) {
      setPage(id);
      return;
    }
    if (id in DISPLAY_LABELS) {
      run.display(id);
      return;
    }
    onOpen(false);
    buttonRef.current?.focus();
    const [lens, measure] = [LENSES.find((value) => value === id), MEASURES.find((value) => value === id)];
    if (page === "lens" && lens) {
      run.lens(lens);
    } else if (page === "lens" && measure) {
      run.measure(measure);
    } else {
      run.action(id);
    }
  }, "choose");
  return buttonRef.current ? /* @__PURE__ */ jsxDEV(
    Menu,
    {
      name: "view",
      label: names[page],
      items: viewItems(facts, page, lenses),
      groups: { ...lensGroups(labels), ...arrangeGroups(labels) },
      anchor: buttonRef.current,
      pane: null,
      rtl,
      mac,
      first: page === "top" ? from : void 0,
      onRun: choose,
      onOut: page === "top" ? void 0 : out,
      onClose: (outside) => {
        onOpen(false);
        if (!outside) {
          buttonRef.current?.focus();
        }
      }
    },
    page,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/BarMenu.tsx",
      lineNumber: 121,
      columnNumber: 9
    }
  ) : null;
}, "Pages");
const BarMenu = /* @__PURE__ */ __name((props) => {
  const { facts, open, buttonRef, onOpen } = props;
  const name = facts.labels.hubv2_viewmenu;
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (!open && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      onOpen(true);
    }
  }, "onKeyDown");
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: buttonRef,
        type: "button",
        className: `${BAR_TIP} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-options`,
        "data-action": "view-options",
        "data-dim-tip": name,
        "aria-label": name,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        onClick: () => onOpen(!open),
        onKeyDown,
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-ellipsis-vertical", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BarMenu.tsx",
          lineNumber: 181,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/BarMenu.tsx",
        lineNumber: 169,
        columnNumber: 13
      }
    ),
    open ? /* @__PURE__ */ jsxDEV(Pages, { ...props }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/BarMenu.tsx",
      lineNumber: 183,
      columnNumber: 21
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/BarMenu.tsx",
    lineNumber: 168,
    columnNumber: 9
  });
}, "BarMenu");
var BarMenu_default = BarMenu;
export {
  BarMenu_default as default
};
//# sourceMappingURL=BarMenu.dev.js.map
