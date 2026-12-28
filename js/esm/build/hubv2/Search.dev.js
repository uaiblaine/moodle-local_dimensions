var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The tree's search: a field, and its hits in a list under it. Choosing a hit reveals it on the
 * canvas (its ancestors opened, loading as needed), selects it and centres it.
 *
 * It stands in the workspace's bar and, where the bar has no room for it, in the popover its button opens (Bar.tsx). While a press
 * links two it stands in a popover of its own (LinkSearch.tsx), where it stays as it is once a hit was chosen: the next one is
 * chosen from the same list, and what closes it is what closes the popover.
 *
 * @module     local_dimensions/hubv2/Search
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { heldKey } from "./gestures";
import { fill, fillCount } from "./strings";
import { useSearch } from "./usesearch";
import { useSlowly } from "./useslowly";
const underName = /* @__PURE__ */ __name((item) => [item.idnumber, item.path].filter(Boolean).join(" \xB7 "), "underName");
const NoHits = /* @__PURE__ */ __name(({ icon, title, text, button, onPress }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", "data-region": "search-empty", children: [
  /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oempty-icon", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${icon}` }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 81,
    columnNumber: 81
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 81,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-title", children: title }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 82,
    columnNumber: 9
  }),
  text ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-text", children: text }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 83,
    columnNumber: 17
  }) : null,
  /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-secondary", onClick: onPress, children: button }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 84,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
  lineNumber: 80,
  columnNumber: 5
}), "NoHits");
const Search = /* @__PURE__ */ __name((props) => {
  const { labels, frameworkid, onChoose, fieldRef, stays = false, leaves = null, note, text = "", onText } = props;
  const [query, setQuery] = useState(text);
  const [open, setOpen] = useState(false);
  const listid = useId();
  const fieldid = useId();
  const box = useRef(null);
  const results = useRef(null);
  const dismissed = useRef(false);
  const { status, found, again } = useSearch(frameworkid, query, () => {
    setOpen(stays || !dismissed.current && (box.current?.contains(document.activeElement) ?? false));
  });
  const waiting = status === "waiting";
  const slowly = useSlowly(waiting ? labels.hubv2_search_waiting : "");
  useEffect(() => {
    if (!open || stays) {
      return void 0;
    }
    const onPointer = /* @__PURE__ */ __name((event) => {
      if (!box.current?.contains(event.target)) {
        setOpen(false);
      }
    }, "onPointer");
    document.addEventListener("pointerdown", onPointer, true);
    return () => document.removeEventListener("pointerdown", onPointer, true);
  }, [open, stays]);
  const onBlur = /* @__PURE__ */ __name((event) => {
    if (!stays && event.relatedTarget && !box.current?.contains(event.relatedTarget)) {
      setOpen(false);
    }
  }, "onBlur");
  const dismiss = /* @__PURE__ */ __name((event) => {
    if (stays) {
      return;
    }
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
  const write = /* @__PURE__ */ __name((next) => {
    setQuery(next);
    onText?.(next);
  }, "write");
  const onListKeyDown = /* @__PURE__ */ __name((event) => {
    if (stays && heldKey(event)) {
      return;
    }
    const buttons = [...results.current?.querySelectorAll("button") ?? []];
    const index = buttons.indexOf(document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = event.key === "ArrowDown" ? Math.min(index + 1, buttons.length - 1) : index - 1;
      (next < 0 ? document.getElementById(fieldid) : buttons[next])?.focus();
    } else if (event.key === "Escape" && !stays) {
      document.getElementById(fieldid)?.focus();
      dismiss(event);
    }
  }, "onListKeyDown");
  const listed = found?.items.filter(({ id }) => id !== leaves) ?? [];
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
          lineNumber: 235,
          columnNumber: 17
        }
      );
    }
    if (hits === null || waiting && listed.length === 0) {
      return /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-search-wait", children: labels.hubv2_search_waiting }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 243,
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
          write("");
          toField();
        }
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 246,
        columnNumber: 13
      }
    );
  }, "told");
  const counted = useMemo(() => {
    const hits = found?.items.filter(({ id }) => id !== leaves).length ?? 0;
    return found === null || hits === 0 && found.items.length > 0 ? "" : fillCount(labels, "hubv2_searchresults", found.total - found.items.length + hits);
  }, [found, labels]);
  const said = /* @__PURE__ */ __name(() => {
    if (waiting) {
      return slowly;
    }
    return status === "failed" ? labels.hubv2_search_failed : counted;
  }, "said");
  const words = told(found);
  const shown = open && status !== "idle" && (words !== null || listed.length > 0);
  return /* @__PURE__ */ jsxDEV("div", { ref: box, className: "local-dimensions-hubv2-search", onBlur, children: [
    /* @__PURE__ */ jsxDEV("label", { className: "visually-hidden", htmlFor: fieldid, children: labels.hubv2_search }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 277,
      columnNumber: 13
    }),
    waiting ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-search-spin", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 280,
      columnNumber: 21
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 279,
      columnNumber: 17
    }) : /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass local-dimensions-hubv2-search-icon", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 282,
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
          write(event.target.value);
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
        lineNumber: 283,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: said() }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 304,
      columnNumber: 13
    }),
    shown ? /* @__PURE__ */ jsxDEV("div", { ref: results, className: "local-dimensions-hubv2-search-results", onKeyDown: onListKeyDown, children: [
      words,
      /* @__PURE__ */ jsxDEV("ul", { id: listid, className: "list-unstyled mb-0", children: listed.map((item) => /* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "local-dimensions-hubv2-search-hit",
          onClick: (event) => {
            if (stays && event.detail > 1) {
              return;
            }
            setOpen(stays);
            onChoose(item);
          },
          children: [
            /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-search-name", children: item.shortname }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
              lineNumber: 323,
              columnNumber: 37
            }),
            underName(item) ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-search-path", children: underName(item) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
              lineNumber: 325,
              columnNumber: 41
            }) : null,
            note?.(item.id) ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-search-note", children: note(item.id) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
              lineNumber: 328,
              columnNumber: 41
            }) : null
          ]
        },
        void 0,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
          lineNumber: 311,
          columnNumber: 33
        }
      ) }, item.id, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 310,
        columnNumber: 29
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 308,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 306,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 276,
    columnNumber: 9
  });
}, "Search");
var Search_default = Search;
export {
  Search_default as default
};
//# sourceMappingURL=Search.dev.js.map
