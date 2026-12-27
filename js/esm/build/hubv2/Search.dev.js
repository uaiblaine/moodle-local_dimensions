var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The tree's search: a field, and its hits in a list under it. Choosing a hit reveals it on the
 * canvas (its ancestors opened, loading as needed), selects it and centres it.
 *
 * It stands in the workspace's bar and, where the bar has no room for it, in the popover its button opens (Bar.tsx).
 *
 * @module     local_dimensions/hubv2/Search
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useRef, useState } from "react";
import { fill, fillCount } from "./strings";
import { useSearch } from "./usesearch";
import { useSlowly } from "./useslowly";
const underName = /* @__PURE__ */ __name((item) => [item.idnumber, item.path].filter(Boolean).join(" \xB7 "), "underName");
const NoHits = /* @__PURE__ */ __name(({ icon, title, text, button, onPress }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", "data-region": "search-empty", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oempty-icon", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${icon}` }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 70,
    columnNumber: 81
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 70,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-title", children: title }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 71,
    columnNumber: 9
  }),
  text ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-text", children: text }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 72,
    columnNumber: 17
  }) : null,
  /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-secondary", onClick: onPress, children: button }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 73,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
  lineNumber: 69,
  columnNumber: 5
}), "NoHits");
const Search = /* @__PURE__ */ __name(({ labels, frameworkid, onChoose, fieldRef }) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const listid = useId();
  const fieldid = useId();
  const box = useRef(null);
  const results = useRef(null);
  const dismissed = useRef(false);
  const { status, found, again } = useSearch(frameworkid, query, () => {
    setOpen(!dismissed.current && (box.current?.contains(document.activeElement) ?? false));
  });
  const waiting = status === "waiting";
  const slowly = useSlowly(waiting ? labels.hubv2_search_waiting : "");
  useEffect(() => {
    if (!open) {
      return void 0;
    }
    const onPointer = /* @__PURE__ */ __name((event) => {
      if (!box.current?.contains(event.target)) {
        setOpen(false);
      }
    }, "onPointer");
    document.addEventListener("pointerdown", onPointer, true);
    return () => document.removeEventListener("pointerdown", onPointer, true);
  }, [open]);
  const onBlur = /* @__PURE__ */ __name((event) => {
    if (event.relatedTarget && !box.current?.contains(event.relatedTarget)) {
      setOpen(false);
    }
  }, "onBlur");
  const dismiss = /* @__PURE__ */ __name((event) => {
    if (open && status !== "idle") {
      event.preventDefault();
      event.stopPropagation();
    }
    dismissed.current = true;
    setOpen(false);
  }, "dismiss");
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (event.key === "Escape") {
      dismiss(event);
    } else if (event.key === "ArrowDown" && open && results.current) {
      event.preventDefault();
      results.current.querySelector("button")?.focus();
    }
  }, "onKeyDown");
  const onListKeyDown = /* @__PURE__ */ __name((event) => {
    const buttons = [...results.current?.querySelectorAll("button") ?? []];
    const index = buttons.indexOf(document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = event.key === "ArrowDown" ? Math.min(index + 1, buttons.length - 1) : index - 1;
      (next < 0 ? document.getElementById(fieldid) : buttons[next])?.focus();
    } else if (event.key === "Escape") {
      document.getElementById(fieldid)?.focus();
      dismiss(event);
    }
  }, "onListKeyDown");
  const toField = /* @__PURE__ */ __name(() => document.getElementById(fieldid)?.focus(), "toField");
  const told = /* @__PURE__ */ __name((hits) => {
    if (status === "failed") {
      return /* @__PURE__ */ jsxDEV(
        NoHits,
        {
          icon: "fa-triangle-exclamation",
          title: labels.hubv2_search_failed,
          button: labels.hubv2_insights_retry,
          onPress: () => {
            toField();
            again();
          }
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
          lineNumber: 203,
          columnNumber: 17
        }
      );
    }
    if (hits === null) {
      return /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-search-wait", children: labels.hubv2_search_waiting }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 211,
        columnNumber: 20
      });
    }
    return hits.items.length > 0 ? null : /* @__PURE__ */ jsxDEV(
      NoHits,
      {
        icon: "fa-magnifying-glass",
        title: fill(labels.hubv2_search_none, hits.query),
        text: labels.hubv2_search_nonehelp,
        button: labels.hubv2_search_clear,
        onPress: () => {
          setQuery("");
          toField();
        }
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 214,
        columnNumber: 13
      }
    );
  }, "told");
  const said = /* @__PURE__ */ __name(() => {
    if (waiting) {
      return slowly;
    }
    if (status === "failed") {
      return labels.hubv2_search_failed;
    }
    return found ? fillCount(labels, "hubv2_searchresults", found.total) : "";
  }, "said");
  const shown = open && status !== "idle";
  return /* @__PURE__ */ jsxDEV("div", { ref: box, className: "local-dimensions-hubv2-search", onBlur, children: [
    /* @__PURE__ */ jsxDEV("label", { className: "visually-hidden", htmlFor: fieldid, children: labels.hubv2_search }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 240,
      columnNumber: 13
    }),
    waiting ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-search-spin", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 243,
      columnNumber: 21
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 242,
      columnNumber: 17
    }) : /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass local-dimensions-hubv2-search-icon", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 245,
      columnNumber: 17
    }),
    /* @__PURE__ */ jsxDEV(
      "input",
      {
        ref: fieldRef,
        id: fieldid,
        type: "search",
        className: "local-dimensions-hubv2-search-field",
        placeholder: labels.managecompetencies_searchplaceholder,
        value: query,
        autoComplete: "off",
        "aria-expanded": shown,
        "aria-controls": listid,
        onChange: (event) => {
          dismissed.current = false;
          setOpen(true);
          setQuery(event.target.value);
        },
        onFocus: () => {
          dismissed.current = false;
          setOpen(status !== "idle");
        },
        onKeyDown
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 246,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: said() }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 267,
      columnNumber: 13
    }),
    shown ? /* @__PURE__ */ jsxDEV("div", { ref: results, className: "local-dimensions-hubv2-search-results", onKeyDown: onListKeyDown, children: [
      told(found),
      /* @__PURE__ */ jsxDEV("ul", { id: listid, className: "list-unstyled mb-0", children: (found?.items ?? []).map((item) => /* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "local-dimensions-hubv2-search-hit",
          onClick: () => {
            setOpen(false);
            onChoose(item);
          },
          children: [
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-search-name", children: item.shortname }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
              lineNumber: 282,
              columnNumber: 37
            }),
            underName(item) ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-search-path", children: underName(item) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
              lineNumber: 284,
              columnNumber: 41
            }) : null
          ]
        },
        void 0,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
          lineNumber: 274,
          columnNumber: 33
        }
      ) }, item.id, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 273,
        columnNumber: 29
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 271,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 269,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 239,
    columnNumber: 9
  });
}, "Search");
var Search_default = Search;
export {
  Search_default as default
};
//# sourceMappingURL=Search.dev.js.map
