var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The lens, a button of the workspace's bar that opens the menu of the lenses and of what the usage one counts.
 *
 * Off, it is called after the lens; on, after the one in force, whose icon it draws. Its word gives way with the bar's
 * (barfit.ts), and is its name all the same. What the menu offers is taken as it opens:
 * an answer that comes meanwhile would put a lens under a key already on its way to another. Every choice closes it, and gives
 * the focus back to the button. A measure is never disabled for want of its lens: choosing one turns the lens on with it, and
 * none is ticked while it is off.
 *
 * @module     local_dimensions/hubv2/LensButton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import { BAR_TIP } from "./barfit";
import { lensAction, specOf } from "./commands";
import { LENSES, MEASURES } from "./insights";
import { LENS_LABELS, MEASURE_LABELS } from "./lenses";
import Menu from "./Menu";
const LENS_ICON = /* @__PURE__ */ jsxDEV(
  "svg",
  {
    className: "local-dimensions-hubv2-lensicon",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.75",
    "aria-hidden": "true",
    children: [
      /* @__PURE__ */ jsxDEV("rect", { x: "3", y: "4", width: "8", height: "7", rx: "1.5", fill: "currentColor" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensButton.tsx",
        lineNumber: 61,
        columnNumber: 9
      }),
      /* @__PURE__ */ jsxDEV("rect", { x: "13", y: "4", width: "8", height: "7", rx: "1.5" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensButton.tsx",
        lineNumber: 62,
        columnNumber: 9
      }),
      /* @__PURE__ */ jsxDEV("rect", { x: "3", y: "13", width: "8", height: "7", rx: "1.5" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensButton.tsx",
        lineNumber: 63,
        columnNumber: 9
      }),
      /* @__PURE__ */ jsxDEV("rect", { x: "13", y: "13", width: "8", height: "7", rx: "1.5", fill: "currentColor", fillOpacity: ".45" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensButton.tsx",
        lineNumber: 64,
        columnNumber: 9
      })
    ]
  },
  void 0,
  true,
  {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LensButton.tsx",
    lineNumber: 59,
    columnNumber: 5
  }
);
const LensButton = /* @__PURE__ */ __name((props) => {
  const { labels, lens, measure, offered, asked, rtl, mac, buttonRef, onLens, onMeasure } = props;
  const [menu, setMenu] = useState(null);
  const on = lens !== "none";
  const word = on ? labels[specOf(lensAction(lens)).label] : labels.hubv2_lens;
  useEffect(() => {
    if (asked) {
      setMenu(null);
    }
  }, [asked]);
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (menu === null && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      setMenu(offered);
    }
  }, "onKeyDown");
  const close = /* @__PURE__ */ __name((outside) => {
    setMenu(null);
    if (!outside) {
      buttonRef.current?.focus();
    }
  }, "close");
  const choose = /* @__PURE__ */ __name((id) => {
    close(false);
    const next = LENSES.find((value) => value === id);
    const counted = MEASURES.find((value) => value === id);
    if (next) {
      onLens(next);
    } else if (counted) {
      onMeasure(counted);
    }
  }, "choose");
  const items = /* @__PURE__ */ __name((lenses) => [
    ...lenses.map((value) => ({
      id: value,
      label: labels[LENS_LABELS[value]],
      icon: specOf(lensAction(value)).icon,
      radio: "lens",
      checked: value === lens
    })),
    ...(lenses.includes("usage") ? MEASURES : []).map((value, index) => ({
      id: value,
      label: labels[MEASURE_LABELS[value]],
      radio: "measure",
      checked: lens === "usage" && value === measure,
      separator: index === 0
    }))
  ], "items");
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: buttonRef,
        type: "button",
        className: `${BAR_TIP} ${on ? "local-dimensions-hubv2-lensbtn local-dimensions-hubv2-lensbtn-on" : "local-dimensions-hubv2-lensbtn"} local-dimensions-hubv2-bartool local-dimensions-hubv2-iconbtn`,
        "data-dim-tip": word,
        "aria-label": word,
        "aria-haspopup": "menu",
        "aria-expanded": menu !== null,
        onClick: () => menu === null ? setMenu(offered) : close(false),
        onKeyDown,
        children: [
          on ? /* @__PURE__ */ jsxDEV("i", { className: `fa ${specOf(lensAction(lens)).icon}`, "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LensButton.tsx",
            lineNumber: 156,
            columnNumber: 23
          }) : LENS_ICON,
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-bar-toolword", children: word }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LensButton.tsx",
            lineNumber: 157,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LensButton.tsx",
            lineNumber: 158,
            columnNumber: 17
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensButton.tsx",
        lineNumber: 144,
        columnNumber: 13
      }
    ),
    menu && buttonRef.current ? /* @__PURE__ */ jsxDEV(
      Menu,
      {
        label: labels.hubv2_lens,
        items: items(menu),
        groups: {
          lens: { label: labels.hubv2_lens, heading: false },
          measure: { label: labels.hubv2_lens_measure, heading: true }
        },
        anchor: buttonRef.current,
        pane: null,
        rtl,
        mac,
        onRun: choose,
        onClose: close
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensButton.tsx",
        lineNumber: 161,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LensButton.tsx",
    lineNumber: 143,
    columnNumber: 9
  });
}, "LensButton");
var LensButton_default = LensButton;
export {
  LensButton_default as default
};
//# sourceMappingURL=LensButton.dev.js.map
