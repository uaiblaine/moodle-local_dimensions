var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The competencies picked, in the panel: each with what tells it from another, a name that goes to it and a cross that lets it go.
 *
 * In the tree's order, which is the one a move and a deletion follow. A pick in a closed branch is here too, and says so: its name
 * is how it is found. The panel only reads, and letting one go writes nothing.
 *
 * How many each is used by is not said: it would be a request a row.
 *
 * @module     local_dimensions/hubv2/PicksList
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef, useState } from "react";
import { useHeldFocus } from "./heldfocus";
import { LIST_PAGE, ShowMore } from "./LensPanel";
import { bandOf } from "./Outline";
import { SheetCross } from "./Panel";
import { fill, fillCount } from "./strings";
const BUTTON = "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom";
const Facts = /* @__PURE__ */ __name(({ labels, row }) => {
  const { node, children, shown } = row;
  const words = [
    ...children ? [fillCount(labels, "hubv2_children", children)] : [],
    ...shown ? [] : [labels.hubv2_bulk_outofsight]
  ];
  if (!node.idnumber && words.length === 0) {
    return null;
  }
  return /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-listname-sub", children: [
    node.idnumber ? /* @__PURE__ */ jsxDEV("bdi", { children: node.idnumber }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
      lineNumber: 84,
      columnNumber: 30
    }) : null,
    words.map((said, index) => index > 0 || node.idnumber ? ` \xB7 ${said}` : said)
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
    lineNumber: 83,
    columnNumber: 9
  });
}, "Facts");
const PicksList = /* @__PURE__ */ __name((props) => {
  const { labels, rows, current, trail, usable, onName, onLetGo, onCurrent, onHide, onClose, headingRef, hideRef } = props;
  const [shown, setShown] = useState(trail?.shown ?? LIST_PAGE);
  const list = useRef(null);
  const next = useRef(0);
  const held = useHeldFocus((gone) => {
    const rest = list.current?.children;
    if (gone.dataset.control === "letgo") {
      const row = rest?.[next.current] ?? rest?.[next.current - 1];
      return row?.querySelector('[data-control="letgo"]') ?? headingRef.current;
    }
    return (gone.dataset.control === "more" ? rest?.[next.current]?.querySelector("button") : null) ?? headingRef.current;
  });
  const visible = rows.slice(0, shown);
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "picks", ...held, children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-head-top", children: [
      /* @__PURE__ */ jsxDEV("h4", { ref: headingRef, tabIndex: -1, className: "local-dimensions-hubv2-mainfact local-dimensions-hubv2-pickstitle", children: fillCount(labels, "hubv2_bulk_selected", rows.length) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
        lineNumber: 115,
        columnNumber: 17
      }),
      onHide ? /* @__PURE__ */ jsxDEV(
        "button",
        {
          ref: hideRef,
          type: "button",
          className: BUTTON,
          "data-action": "hide-panel",
          "aria-label": labels.hubv2_panel_hide,
          "data-dim-tip": labels.hubv2_panel_hide,
          onClick: onHide,
          children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-angles-right local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
            lineNumber: 121,
            columnNumber: 25
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
          lineNumber: 119,
          columnNumber: 21
        }
      ) : null,
      onClose ? /* @__PURE__ */ jsxDEV(SheetCross, { labels, onClose }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
        lineNumber: 124,
        columnNumber: 28
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
      lineNumber: 114,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm local-dimensions-hubv2-pickscurrent", onClick: onCurrent, children: fill(labels.hubv2_bulk_current, current) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
      lineNumber: 126,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("ul", { ref: list, className: "local-dimensions-hubv2-lenslist list-unstyled mb-0", children: visible.map((row, index) => {
      const { id, shortname } = row.node;
      const band = bandOf(row.node);
      const name = fill(labels.hubv2_bulk_unselect, shortname);
      return /* @__PURE__ */ jsxDEV("li", { className: "local-dimensions-hubv2-pickrow", children: [
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "local-dimensions-hubv2-listname",
            "data-name": id,
            "aria-current": trail?.name === String(id) ? "true" : void 0,
            onClick: () => onName(id, { shown, name: String(id) }),
            children: [
              /* @__PURE__ */ jsxDEV("span", { className: band.className, style: band.style, "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
                lineNumber: 139,
                columnNumber: 33
              }),
              /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-listname-body", children: /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-listname-text", children: [
                /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-pickname", children: /* @__PURE__ */ jsxDEV("bdi", { children: shortname }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
                  lineNumber: 142,
                  columnNumber: 91
                }) }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
                  lineNumber: 142,
                  columnNumber: 41
                }),
                " ",
                /* @__PURE__ */ jsxDEV(Facts, { labels, row }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
                  lineNumber: 143,
                  columnNumber: 41
                })
              ] }, void 0, true, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
                lineNumber: 141,
                columnNumber: 37
              }) }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
                lineNumber: 140,
                columnNumber: 33
              })
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
            lineNumber: 136,
            columnNumber: 29
          }
        ),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: BUTTON,
            "data-control": "letgo",
            "aria-label": name,
            "data-dim-tip": name,
            "aria-disabled": usable ? void 0 : true,
            onClick: (event) => {
              if (usable) {
                next.current = index;
                event.currentTarget.focus();
                onLetGo(id);
              }
            },
            children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
              lineNumber: 157,
              columnNumber: 33
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
            lineNumber: 147,
            columnNumber: 29
          }
        )
      ] }, id, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
        lineNumber: 135,
        columnNumber: 25
      });
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
      lineNumber: 129,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(ShowMore, { labels, left: rows.length - visible.length, onMore: () => {
      next.current = visible.length;
      setShown(shown + LIST_PAGE);
    } }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
      lineNumber: 163,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/PicksList.tsx",
    lineNumber: 113,
    columnNumber: 9
  });
}, "PicksList");
var PicksList_default = PicksList;
export {
  PicksList_default as default
};
//# sourceMappingURL=PicksList.dev.js.map
