var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The head of the list: how many templates there are, what makes one, the list's options, and under them what the list is filtered
 * by.
 *
 * The count says how many are listed and how many more are hidden, the latter to who manages them. With one context shown and a
 * filter in force, a button looks for the same in every context.
 *
 * @module     local_dimensions/plans/ListHead
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { heldKey } from "../hubv2/gestures";
import Menu from "../hubv2/Menu";
import { fill, fillCount } from "../hubv2/strings";
import { optionItems } from "./commands";
const countWords = /* @__PURE__ */ __name((labels, { asked, total, hiddenmatching }) => ({
  listed: fillCount(labels, "hubplans_count", total),
  hidden: hiddenmatching > 0 && !asked.withhidden ? fillCount(labels, "hubplans_counthidden", hiddenmatching) : ""
}), "countWords");
const Chips = /* @__PURE__ */ __name(({ labels, list: { asked }, plans, optionsRef }) => {
  const box = useRef(null);
  if (asked.has.length === 0) {
    return null;
  }
  const remove = /* @__PURE__ */ __name((index) => {
    const chips = [...box.current?.querySelectorAll(".local-dimensions-plans-chip") ?? []];
    (chips[index + 1] ?? chips[index - 1] ?? optionsRef.current)?.focus();
    plans.unfilter(asked.has[index].id);
  }, "remove");
  return /* @__PURE__ */ jsxDEV("div", { ref: box, className: "local-dimensions-plans-chips", "data-region": "plans-chips", children: [
    asked.has.map(({ id, name }, index) => /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-plans-chip",
        title: name,
        "aria-label": fill(labels.central_plans_removefilter, name),
        onKeyDown: heldKey,
        onClick: () => remove(index),
        children: [
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-chipname", children: name }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
            lineNumber: 101,
            columnNumber: 21
          }),
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
            lineNumber: 102,
            columnNumber: 21
          })
        ]
      },
      id,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
        lineNumber: 99,
        columnNumber: 17
      }
    )),
    asked.scope.kind === "context" ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-quiet", onClick: () => {
      optionsRef.current?.focus();
      plans.goTo({ kind: "whole" });
    }, children: [
      /* @__PURE__ */ jsxDEV("i", { className: "fa fa-layer-group", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
        lineNumber: 110,
        columnNumber: 21
      }),
      labels.hubplans_allcontexts
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
      lineNumber: 106,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
    lineNumber: 97,
    columnNumber: 9
  });
}, "Chips");
const ListHead = /* @__PURE__ */ __name((props) => {
  const { labels, list, plans, known, slow, doing, open, onOpen, onNew, onImport, onExport, optionsRef, rtl, mac } = props;
  const { asked, status, total, hidden, cancreate } = list;
  const [pressed, setPressed] = useState(null);
  useEffect(() => {
    if (status !== "reading") {
      setPressed(null);
    }
  }, [status, asked]);
  const withhidden = pressed ?? asked.withhidden;
  const count = countWords(labels, list);
  const close = /* @__PURE__ */ __name((outside) => {
    onOpen(false);
    if (!outside) {
      optionsRef.current?.focus();
    }
  }, "close");
  const run = /* @__PURE__ */ __name((id) => {
    if (id === "showhidden") {
      setPressed(!withhidden);
      plans.showHidden(!withhidden);
      return;
    }
    close(false);
    if (id === "import" && optionsRef.current) {
      onImport(optionsRef.current);
    } else if (id === "exportlist") {
      onExport();
    } else if (id === "sortname" || id === "sortdue") {
      plans.sortBy(id === "sortname" ? "name" : "due");
    }
  }, "run");
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-head", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-headline", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-plans-count", children: [
        doing !== "" ? /* @__PURE__ */ jsxDEV("span", { children: doing }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
          lineNumber: 175,
          columnNumber: 37
        }) : null,
        known && doing === "" ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV("span", { children: count.listed }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
            lineNumber: 178,
            columnNumber: 29
          }),
          count.hidden ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
            " ",
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-counthidden", children: count.hidden }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
              lineNumber: 179,
              columnNumber: 48
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
            lineNumber: 179,
            columnNumber: 45
          }) : null
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
          lineNumber: 177,
          columnNumber: 25
        }) : null,
        slow || doing !== "" ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
          " ",
          /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
            lineNumber: 182,
            columnNumber: 48
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
          lineNumber: 182,
          columnNumber: 45
        }) : null
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
        lineNumber: 174,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-headtools", children: [
        cancreate ? /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "local-dimensions-hubv2-barbtn local-dimensions-plans-new",
            onClick: (event) => onNew(event.currentTarget),
            children: [
              /* @__PURE__ */ jsxDEV("i", { className: "fa fa-plus", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
                lineNumber: 188,
                columnNumber: 29
              }),
              labels.hubplans_new
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
            lineNumber: 186,
            columnNumber: 25
          }
        ) : null,
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            ref: optionsRef,
            type: "button",
            className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom\n                            local-dimensions-plans-options",
            "aria-label": labels.hubplans_options,
            "data-dim-tip": labels.hubplans_options,
            "aria-haspopup": "menu",
            "aria-expanded": open,
            onClick: () => open ? close(false) : onOpen(true),
            children: [
              /* @__PURE__ */ jsxDEV("i", { className: "fa fa-sliders", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
                lineNumber: 202,
                columnNumber: 25
              }),
              /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
                lineNumber: 203,
                columnNumber: 25
              })
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
            lineNumber: 191,
            columnNumber: 21
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
        lineNumber: 184,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
      lineNumber: 173,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(Chips, { labels, list, plans, optionsRef }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
      lineNumber: 207,
      columnNumber: 13
    }),
    open && optionsRef.current ? /* @__PURE__ */ jsxDEV(
      Menu,
      {
        label: labels.hubplans_options,
        name: "plans-options",
        anchor: optionsRef.current,
        pane: null,
        rtl,
        mac,
        items: optionItems(labels, { sort: asked.sort, withhidden, hidden, cancreate, total }),
        groups: { sort: { label: labels.hubplans_sort, heading: true } },
        onClose: close,
        onRun: (id) => run(id)
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
        lineNumber: 209,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/ListHead.tsx",
    lineNumber: 172,
    columnNumber: 9
  });
}, "ListHead");
var ListHead_default = ListHead;
export {
  countWords,
  ListHead_default as default
};
//# sourceMappingURL=ListHead.dev.js.map
