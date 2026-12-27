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
import { useEffect, useId, useRef, useState } from "react";
import { notifyError } from "./amd";
import { track } from "./pending";
import { search } from "./repository";
import { fillCount } from "./strings";
const DEBOUNCE_MS = 300;
const MIN_QUERY = 2;
const underName = /* @__PURE__ */ __name((item) => [item.idnumber, item.path].filter(Boolean).join(" \xB7 "), "underName");
const Search = /* @__PURE__ */ __name(({ labels, frameworkid, onChoose, fieldRef, stays = false, leaves = null, note }) => {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState(null);
  const [open, setOpen] = useState(false);
  const listid = useId();
  const fieldid = useId();
  const box = useRef(null);
  const list = useRef(null);
  const asked = useRef(0);
  const dismissed = useRef(false);
  useEffect(() => {
    const text = query.trim();
    const ask = ++asked.current;
    if (text.length < MIN_QUERY) {
      setHits(null);
      return void 0;
    }
    const timer = window.setTimeout(() => {
      track("search", search(frameworkid, text)).then((answer) => {
        if (ask === asked.current) {
          setHits(answer);
          setOpen(!dismissed.current && (box.current?.contains(document.activeElement) ?? false));
        }
        return null;
      }).catch(notifyError);
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [query, frameworkid]);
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
    if (open && hits !== null) {
      event.preventDefault();
      event.stopPropagation();
    }
    dismissed.current = true;
    setOpen(false);
  }, "dismiss");
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (event.key === "Escape") {
      dismiss(event);
    } else if (event.key === "ArrowDown" && open && list.current) {
      event.preventDefault();
      list.current.querySelector("button")?.focus();
    }
  }, "onKeyDown");
  const onListKeyDown = /* @__PURE__ */ __name((event) => {
    const buttons = [...list.current?.querySelectorAll("button") ?? []];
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
  const shown = open && hits !== null;
  const listed = hits?.items.filter(({ id }) => id !== leaves) ?? [];
  return /* @__PURE__ */ jsxDEV("div", { ref: box, className: "local-dimensions-hubv2-search", onBlur, children: [
    /* @__PURE__ */ jsxDEV("label", { className: "visually-hidden", htmlFor: fieldid, children: labels.hubv2_search }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 201,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass local-dimensions-hubv2-search-icon", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 202,
      columnNumber: 13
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
          setQuery(event.target.value);
        },
        onFocus: () => {
          dismissed.current = false;
          setOpen(hits !== null);
        },
        onKeyDown
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 203,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: hits !== null ? fillCount(labels, "hubv2_searchresults", hits.total) : "" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 223,
      columnNumber: 13
    }),
    shown ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-search-results", children: [
      hits.items.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "text-muted small m-2", children: labels.hubv2_searchnone }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 229,
        columnNumber: 48
      }) : null,
      /* @__PURE__ */ jsxDEV("ul", { id: listid, ref: list, className: "list-unstyled mb-0", onKeyDown: onListKeyDown, children: listed.map((item) => /* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(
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
              lineNumber: 245,
              columnNumber: 37
            }),
            underName(item) ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-search-path", children: underName(item) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
              lineNumber: 247,
              columnNumber: 41
            }) : null,
            note?.(item.id) ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-search-note", children: note(item.id) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
              lineNumber: 250,
              columnNumber: 41
            }) : null
          ]
        },
        void 0,
        true,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
          lineNumber: 233,
          columnNumber: 33
        }
      ) }, item.id, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 232,
        columnNumber: 29
      })) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
        lineNumber: 230,
        columnNumber: 21
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
      lineNumber: 227,
      columnNumber: 17
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/Search.tsx",
    lineNumber: 200,
    columnNumber: 9
  });
}, "Search");
var Search_default = Search;
export {
  Search_default as default
};
//# sourceMappingURL=Search.dev.js.map
