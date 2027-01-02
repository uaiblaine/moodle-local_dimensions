var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The search of the bar: templates, which a press opens, and competencies, which a press filters the list by.
 *
 * Its keys are the other tab's (hubv2/Search.tsx): down enters the results, Escape closes them, and Enter in the field takes the
 * first one, waiting for the answer to what was typed. Each group says how many more there are, and who manages hidden templates is
 * told of those that match, with a press that lists them.
 *
 * It is drawn in the bar and in the popover of a bar with no room for it (hubv2/Bar.tsx `searchslot`).
 *
 * @module     local_dimensions/plans/PlanSearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useRef, useState } from "react";
import { heldKey } from "../hubv2/gestures";
import { fill, fillCount } from "../hubv2/strings";
import { useSlowly } from "../hubv2/useslowly";
import { Band } from "./Row";
import { usePlanSearch } from "./useplansearch";
const Hits = /* @__PURE__ */ __name(({ title, hits, word, onChoose }) => {
  const id = useId();
  return hits.length === 0 ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("p", { id, className: "local-dimensions-plans-hitshead", children: title }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 68,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("ul", { "aria-labelledby": id, className: "list-unstyled mb-0", children: hits.map((hit) => /* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-hubv2-search-hit local-dimensions-plans-hit",
        onClick: (event) => onChoose(hit, event.detail === 0),
        children: [
          /* @__PURE__ */ jsxDEV(Band, { colour: hit.colour }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
            lineNumber: 74,
            columnNumber: 29
          }),
          /* @__PURE__ */ jsxDEV("bdi", { className: "local-dimensions-plans-hitname", children: hit.name }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
            lineNumber: 75,
            columnNumber: 29
          }),
          hit.hidden ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-status", children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-eye-slash", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
              lineNumber: 78,
              columnNumber: 37
            }),
            word
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
            lineNumber: 77,
            columnNumber: 33
          }) : null,
          hit.note ? /* @__PURE__ */ jsxDEV("bdi", { className: "local-dimensions-plans-hitnote", children: hit.note }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
            lineNumber: 81,
            columnNumber: 41
          }) : null
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
        lineNumber: 72,
        columnNumber: 25
      }
    ) }, hit.key, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 71,
      columnNumber: 21
    })) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 69,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
    lineNumber: 67,
    columnNumber: 9
  });
}, "Hits");
const totalOf = /* @__PURE__ */ __name(({ templates, moretemplates, competencies, morecompetencies }) => templates.length + moretemplates + competencies.length + morecompetencies, "totalOf");
const PlanSearch = /* @__PURE__ */ __name((props) => {
  const { labels, asked, fieldRef, onTemplate, onCompetency, onShowHidden, done } = props;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const fieldid = useId();
  const listid = useId();
  const box = useRef(null);
  const results = useRef(null);
  const search = usePlanSearch(asked, query);
  const { status, found } = search;
  const waiting = status === "waiting";
  const slowly = useSlowly(waiting ? labels.hubv2_search_waiting : "");
  const shown = open && status !== "idle";
  const close = /* @__PURE__ */ __name(() => {
    setOpen(false);
    search.leave();
  }, "close");
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    if (!shown) {
      return void 0;
    }
    const onPointer = /* @__PURE__ */ __name((event) => {
      if (!box.current?.contains(event.target)) {
        latest.current();
      }
    }, "onPointer");
    document.addEventListener("pointerdown", onPointer, true);
    return () => document.removeEventListener("pointerdown", onPointer, true);
  }, [shown]);
  const toField = /* @__PURE__ */ __name(() => document.getElementById(fieldid)?.focus(), "toField");
  const choose = /* @__PURE__ */ __name((hit, bykey) => {
    if (bykey) {
      toField();
    }
    close();
    done?.();
    if (hit.kind === "template") {
      onTemplate(hit.of.id);
    } else {
      onCompetency({ id: hit.of.id, name: hit.of.shortname });
    }
  }, "choose");
  const templatesOf = /* @__PURE__ */ __name((answer) => (answer?.templates ?? []).map((one) => ({
    key: `t${one.id}`,
    name: one.shortname,
    note: one.idnumber,
    colour: one.bgcolor,
    hidden: !one.visible,
    of: one,
    kind: "template"
  })), "templatesOf");
  const competenciesOf = /* @__PURE__ */ __name((answer) => (answer?.competencies ?? []).map((one) => ({
    key: `c${one.id}`,
    name: one.shortname,
    note: fillCount(labels, "hubplans_count", one.templatecount),
    colour: one.bgcolor,
    hidden: false,
    of: one,
    kind: "competency"
  })), "competenciesOf");
  const onFieldKey = /* @__PURE__ */ __name((event) => {
    if (event.key === "Escape" && shown) {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === "ArrowDown" && shown) {
      event.preventDefault();
      results.current?.querySelector("button")?.focus();
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (!heldKey(event)) {
        search.enter((answer) => {
          const first = [...templatesOf(answer), ...competenciesOf(answer)][0];
          if (first) {
            choose(first, false);
          }
        });
      }
    }
  }, "onFieldKey");
  const onListKey = /* @__PURE__ */ __name((event) => {
    if (heldKey(event)) {
      return;
    }
    const buttons = [...results.current?.querySelectorAll("button") ?? []];
    const index = buttons.indexOf(document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = event.key === "ArrowDown" ? Math.min(index + 1, buttons.length - 1) : index - 1;
      (next < 0 ? document.getElementById(fieldid) : buttons[next])?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      toField();
      close();
    }
  }, "onListKey");
  const onBlur = /* @__PURE__ */ __name((event) => {
    if (event.relatedTarget && !box.current?.contains(event.relatedTarget)) {
      close();
    }
  }, "onBlur");
  const more = found ? [
    ...found.moretemplates > 0 ? [fillCount(labels, "hubplans_count", found.moretemplates)] : [],
    ...found.morecompetencies > 0 ? [fillCount(labels, "hubv2_competencies", found.morecompetencies)] : []
  ].join(", ") : "";
  const concealed = found && !asked.withhidden ? found.hiddenmatching : 0;
  const nothing = status === "found" && found !== null && totalOf(found) === 0;
  const said = /* @__PURE__ */ __name(() => {
    if (waiting) {
      return slowly;
    }
    if (status === "failed") {
      return labels.hubv2_search_failed;
    }
    return status === "found" && found ? [
      fillCount(labels, "hubv2_searchresults", totalOf(found)),
      ...concealed > 0 ? [fillCount(labels, "hubplans_search_hidden", concealed)] : []
    ].join(", ") : "";
  }, "said");
  const instead = /* @__PURE__ */ __name((icon, title, button, run) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", "data-region": "search-empty", children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oempty-icon", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${icon}` }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 299,
      columnNumber: 85
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 299,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-title", children: title }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 300,
      columnNumber: 13
    }),
    nothing ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-text", children: labels.hubv2_search_nonehelp }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 301,
      columnNumber: 24
    }) : null,
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-secondary", onClick: () => {
      toField();
      run();
    }, children: button }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 302,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
    lineNumber: 298,
    columnNumber: 9
  }), "instead");
  return /* @__PURE__ */ jsxDEV("div", { ref: box, className: "local-dimensions-hubv2-search", onBlur, children: [
    /* @__PURE__ */ jsxDEV("label", { className: "visually-hidden", htmlFor: fieldid, children: labels.hubplans_search }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 311,
      columnNumber: 13
    }),
    waiting ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-search-spin", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 314,
      columnNumber: 21
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 313,
      columnNumber: 17
    }) : /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass local-dimensions-hubv2-search-icon", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 316,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV(
      "input",
      {
        ref: fieldRef,
        id: fieldid,
        type: "search",
        className: "local-dimensions-hubv2-search-field",
        autoComplete: "off",
        placeholder: labels.hubplans_search,
        value: query,
        "aria-expanded": shown,
        "aria-controls": listid,
        onChange: (event) => {
          setOpen(true);
          setQuery(event.target.value);
        },
        onFocus: () => setOpen(true),
        onKeyDown: onFieldKey
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
        lineNumber: 317,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: said() }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
      lineNumber: 324,
      columnNumber: 13
    }),
    shown ? /* @__PURE__ */ jsxDEV(
      "div",
      {
        ref: results,
        id: listid,
        onKeyDown: onListKey,
        className: "local-dimensions-hubv2-search-results local-dimensions-plans-results",
        children: [
          status === "failed" ? instead("fa-triangle-exclamation", labels.hubv2_search_failed, labels.hubv2_insights_retry, search.again) : null,
          waiting && found === null ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-search-wait", children: labels.hubv2_search_waiting }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
            lineNumber: 332,
            columnNumber: 25
          }) : null,
          nothing ? instead(
            "fa-magnifying-glass",
            fill(labels.hubplans_search_none, found.query),
            labels.hubv2_search_clear,
            () => setQuery("")
          ) : null,
          /* @__PURE__ */ jsxDEV(
            Hits,
            {
              title: labels.hubplans_search_templates,
              hits: templatesOf(found),
              word: labels.hubplans_hidden,
              onChoose: choose
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
              lineNumber: 336,
              columnNumber: 21
            }
          ),
          /* @__PURE__ */ jsxDEV(Hits, { title: labels.hubplans_search_competencies, hits: competenciesOf(found), word: "", onChoose: choose }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
            lineNumber: 338,
            columnNumber: 21
          }),
          more ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-plans-hitshead", children: fill(labels.hubplans_search_morefound, more) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
            lineNumber: 340,
            columnNumber: 25
          }) : null,
          concealed > 0 ? /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "local-dimensions-hubv2-search-hit local-dimensions-plans-hit",
              onClick: () => {
                toField();
                onShowHidden();
              },
              children: [
                /* @__PURE__ */ jsxDEV("i", { className: "fa fa-eye-slash local-dimensions-plans-hiticon", "aria-hidden": "true" }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
                  lineNumber: 349,
                  columnNumber: 29
                }),
                /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-hitname", children: fillCount(labels, "hubplans_search_hidden", concealed) }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
                  lineNumber: 350,
                  columnNumber: 29
                }),
                /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-hitnote", children: labels.hubplans_show }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
                  lineNumber: 353,
                  columnNumber: 29
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
              lineNumber: 343,
              columnNumber: 25
            }
          ) : null
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
        lineNumber: 326,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/PlanSearch.tsx",
    lineNumber: 310,
    columnNumber: 9
  });
}, "PlanSearch");
var PlanSearch_default = PlanSearch;
export {
  PlanSearch_default as default
};
//# sourceMappingURL=PlanSearch.dev.js.map
