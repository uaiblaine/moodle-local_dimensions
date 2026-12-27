var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The list of what a lens is about, which fills the panel on request: the unused competencies, the rules, the related pairs.
 *
 * A lens paints only what is drawn. In a framework of thousands with closed branches, a dozen rules are found by reading. The
 * list only reads: a name goes to its competency, which the panel then describes, with the way back to the same place here.
 *
 * It names competencies the tree may not have loaded: such a name is a grey block until the workspace knows it. It is
 * asked for a page at a time.
 *
 * @module     local_dimensions/hubv2/LensList
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef, useState } from "react";
import { lensAction, specOf } from "./commands";
import { useHeldFocus } from "./heldfocus";
import { InsightsStatus, LIST_PAGE, Name, ShowMore, useNames } from "./LensPanel";
import { pairWords, ruleLine, rulesInOrder, unusedIds } from "./lenses";
const entriesOf = /* @__PURE__ */ __name(({ labels, lens, measure, loaded }, index) => {
  if (lens === "usage") {
    const { ids, complete } = unusedIds(index, measure, loaded);
    return { complete, entries: ids.map((id) => ({ key: String(id), items: [{ id, key: String(id) }], words: "", warning: "" })) };
  }
  if (lens === "rules") {
    return { complete: true, entries: rulesInOrder(index.answer.rules).map((rule) => ({
      key: String(rule.competencyid),
      items: [{ id: rule.competencyid, key: String(rule.competencyid) }],
      words: ruleLine(labels, rule),
      warning: rule.canfire ? "" : labels.hubv2_lens_rule_cannotfire
    })) };
  }
  return { complete: true, entries: index.answer.pairs.map(({ a, b }) => ({
    key: `${a}-${b}`,
    items: [{ id: a, key: `${a}-${b}-a` }, { id: b, key: `${a}-${b}-b` }],
    words: "",
    warning: ""
  })) };
}, "entriesOf");
const Row = /* @__PURE__ */ __name(({ labels, entry, current, nameOf, onName }) => {
  const names = entry.items.map((item) => nameOf(item.id));
  const pair = entry.items.length === 2;
  return /* @__PURE__ */ jsxDEV(
    "li",
    {
      className: pair ? "local-dimensions-hubv2-listpair" : void 0,
      "aria-label": pair && names[0] !== null && names[1] !== null ? pairWords(labels, names[0], names[1]) : void 0,
      children: entry.items.map((item, at) => /* @__PURE__ */ jsxDEV("span", { className: pair ? "local-dimensions-hubv2-listend" : void 0, children: [
        at === 1 ? /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrows-left-right local-dimensions-hubv2-pairsep", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
          lineNumber: 116,
          columnNumber: 29
        }) : null,
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "local-dimensions-hubv2-listname",
            "data-name": item.key,
            "aria-current": item.key === current ? "true" : void 0,
            "aria-busy": names[at] === null ? true : void 0,
            onClick: () => onName(item),
            children: [
              /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-listname-body", children: [
                /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-listname-text", children: [
                  /* @__PURE__ */ jsxDEV("bdi", { children: /* @__PURE__ */ jsxDEV(Name, { name: names[at] }, void 0, false, {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
                    lineNumber: 122,
                    columnNumber: 34
                  }) }, void 0, false, {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
                    lineNumber: 122,
                    columnNumber: 29
                  }),
                  entry.words ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
                    " ",
                    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-listname-sub", children: /* @__PURE__ */ jsxDEV("bdi", { children: entry.words }, void 0, false, {
                      fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
                      lineNumber: 124,
                      columnNumber: 94
                    }) }, void 0, false, {
                      fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
                      lineNumber: 124,
                      columnNumber: 40
                    })
                  ] }, void 0, true, {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
                    lineNumber: 124,
                    columnNumber: 33
                  }) : null
                ] }, void 0, true, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
                  lineNumber: 121,
                  columnNumber: 25
                }),
                entry.warning ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
                  " ",
                  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status local-dimensions-hubv2-status--warning", children: [
                    /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
                      fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
                      lineNumber: 131,
                      columnNumber: 37
                    }),
                    entry.warning
                  ] }, void 0, true, {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
                    lineNumber: 130,
                    columnNumber: 33
                  })
                ] }, void 0, true, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
                  lineNumber: 128,
                  columnNumber: 29
                }) : null
              ] }, void 0, true, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
                lineNumber: 120,
                columnNumber: 21
              }),
              pair ? null : /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-right local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
                lineNumber: 137,
                columnNumber: 25
              })
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
            lineNumber: 117,
            columnNumber: 17
          }
        )
      ] }, item.key, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
        lineNumber: 115,
        columnNumber: 45
      }))
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
      lineNumber: 113,
      columnNumber: 9
    }
  );
}, "Row");
const LensList = /* @__PURE__ */ __name((props) => {
  const { labels, lens, state, view, trail, nameOf, need, onName, onRetry, onClose, headingRef } = props;
  const [shown, setShown] = useState(trail?.shown ?? LIST_PAGE);
  const list = useRef(null);
  const fresh = useRef(0);
  const held = useHeldFocus((gone) => gone.dataset.control === "more" ? list.current?.children[fresh.current]?.querySelector("button") ?? headingRef.current : headingRef.current);
  const { entries, complete } = state.index ? entriesOf(props, state.index) : { entries: [], complete: true };
  const visible = entries.slice(0, shown);
  useNames(visible.flatMap((entry) => entry.items.map((item) => item.id)), need);
  return /* @__PURE__ */ jsxDEV("section", { className: "local-dimensions-hubv2-sec", "data-region": "lens", ...held, children: [
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-checker-head", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-kicker mb-0", children: labels[specOf(lensAction(lens)).label] }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
        lineNumber: 165,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom",
          "aria-label": labels.hubv2_lens_list_close,
          "data-dim-tip": labels.hubv2_lens_list_close,
          onClick: onClose,
          children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
            lineNumber: 168,
            columnNumber: 21
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
          lineNumber: 166,
          columnNumber: 17
        }
      )
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
      lineNumber: 164,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("h4", { ref: headingRef, tabIndex: -1, className: "local-dimensions-hubv2-mainfact", children: view.list?.title }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
      lineNumber: 171,
      columnNumber: 13
    }),
    view.about ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: view.about }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
      lineNumber: 172,
      columnNumber: 27
    }) : null,
    complete ? null : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-subfact", children: labels.hubv2_lens_unused_partial }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
      lineNumber: 173,
      columnNumber: 32
    }),
    /* @__PURE__ */ jsxDEV(InsightsStatus, { labels, state, onRetry, headingRef, quiet: true, told: true }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
      lineNumber: 175,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("ul", { ref: list, className: "local-dimensions-hubv2-lenslist list-unstyled mb-0", children: visible.map((entry) => /* @__PURE__ */ jsxDEV(
      Row,
      {
        labels,
        entry,
        current: trail?.name ?? null,
        nameOf,
        onName: (item) => onName(item.id, { shown, name: item.key })
      },
      entry.key,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
        lineNumber: 178,
        columnNumber: 21
      }
    )) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
      lineNumber: 176,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(ShowMore, { labels, left: entries.length - visible.length, onMore: () => {
      fresh.current = visible.length;
      setShown(shown + LIST_PAGE);
    } }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
      lineNumber: 182,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LensList.tsx",
    lineNumber: 163,
    columnNumber: 9
  });
}, "LensList");
var LensList_default = LensList;
export {
  LensList_default as default
};
//# sourceMappingURL=LensList.dev.js.map
