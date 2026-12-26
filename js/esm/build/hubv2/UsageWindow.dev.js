var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The window of where a competency is used, whatever the number: a tab for each kind the viewer is told of, a search, and
 * a table whose heading stays and whose first column sorts.
 *
 * It opens from a number of the panel, on that number's kind. What it holds and asks next is usagepages.ts's; here are
 * the requests, the keys and the focus. The next page is read as the end of the table comes into view, and by a button
 * there, which is the keyboard's way. The activities of further courses are read by a press alone: that is the costly step.
 *
 * The focus never leaves it for the page's body, where Escape is unheard (heldfocus.ts). A control that goes while the
 * rows it asked for are read leaves the focus on the list's region, and the answer gives it to that control again if it is
 * back, else to the first new row, else to the button that tries again. A search that was let go of leaves it there too.
 *
 * What the service says of the viewer's access while it is open is the panel's to know: a kind they lost goes from both, and
 * the window goes to the first one left, or closes.
 *
 * It is a dialogue of the workspace's own (Dialog.tsx): Escape clears the search first and closes it after.
 *
 * @module     local_dimensions/hubv2/UsageWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useId, useLayoutEffect, useReducer, useRef, useState } from "react";
import Dialog from "./Dialog";
import { useHeldDialogue } from "./heldfocus";
import { track } from "./pending";
import { readUsage } from "./repository";
import { fill, fillCount, fillObject } from "./strings";
import { isPartial } from "./usage";
import { COLUMNS, UsageSkeleton, UsageTable } from "./UsageRows";
import { PAGE, countsOf, nextStep, openWindow, orderOf, shownRows, windowReducer } from "./usagepages";
const DEBOUNCE_MS = 300;
const SETTLE_MS = 50;
const EMPTY = {
  courses: "central_links_nocourses",
  activities: "central_usage_noactivities",
  templates: "central_usage_noplans"
};
const Floor = /* @__PURE__ */ __name(({ labels, total, partial }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  total,
  partial ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", children: "+" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
      lineNumber: 99,
      columnNumber: 15
    }),
    /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
      " ",
      labels.hubv2_usage_ormore
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
      lineNumber: 99,
      columnNumber: 48
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
    lineNumber: 99,
    columnNumber: 13
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
  lineNumber: 96,
  columnNumber: 5
}), "Floor");
const foundWords = /* @__PURE__ */ __name((labels, state) => {
  const { matching } = countsOf(state);
  if (!isPartial(state)) {
    return fillCount(labels, "hubv2_searchresults", matching);
  }
  const read = { read: String(state.coursesread), total: String(state.coursestotal) };
  return matching === 0 ? fillObject(labels.hubv2_usage_nothingyet, read) : fillObject(labels.hubv2_usage_foundsofar, { ...read, count: String(matching) });
}, "foundWords");
const spoken = /* @__PURE__ */ __name((labels, state) => {
  const { matching } = countsOf(state);
  const partial = isPartial(state);
  const read = { read: String(state.coursesread), total: String(state.coursestotal) };
  switch (state.said) {
    case "found":
      return foundWords(labels, state);
    case "page":
      return fillObject(labels.hubv2_usage_shown, {
        shown: String(shownRows(state).length),
        total: partial ? `${matching} ${labels.hubv2_usage_ormore}` : String(matching)
      });
    case "courses":
      if (state.query === "") {
        return fillObject(labels.hubv2_usage_read, read);
      }
      return partial ? foundWords(labels, state) : `${fillObject(labels.hubv2_usage_read, read)} ${foundWords(labels, state)}`;
    case "failed":
      return labels.hubv2_usage_failed;
    default:
      return "";
  }
}, "spoken");
const shownWords = /* @__PURE__ */ __name((labels, state) => {
  const { total, matching } = countsOf(state);
  const words = fillObject(labels.hubv2_usage_shown, {
    shown: String(shownRows(state).length),
    total: `${state.query === "" ? total : matching}${isPartial(state) ? "+" : ""}`
  });
  return state.kind === "templates" ? `${words}.` : `${words}. ${labels.hubv2_usage_newtab}`;
}, "shownWords");
const Nothing = /* @__PURE__ */ __name(({ labels, state, onward, onClear }) => {
  const finding = state.query !== "";
  let words = finding ? fill(labels.hubv2_usage_nomatch, state.query) : labels[EMPTY[state.kind]];
  if (isPartial(state)) {
    words = fillObject(labels.hubv2_usage_nothingyet, { read: String(state.coursesread), total: String(state.coursestotal) });
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", children: [
    /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oempty-icon", children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${finding ? "fa-magnifying-glass" : "fa-link-slash"}`, "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
      lineNumber: 193,
      columnNumber: 17
    }) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
      lineNumber: 192,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-title", children: words }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
      lineNumber: 195,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "d-flex flex-wrap justify-content-center gap-2", children: [
      onward,
      finding ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-secondary", onClick: onClear, children: labels.hubv2_usage_clear }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
        lineNumber: 199,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
      lineNumber: 196,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
    lineNumber: 191,
    columnNumber: 9
  });
}, "Nothing");
const Tabs = /* @__PURE__ */ __name(({ labels, id, kinds, chosen, counts, rtl, onChoose }) => {
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    const at = kinds.indexOf(chosen);
    const count = kinds.length;
    const places = {
      Home: 0,
      End: count - 1,
      [rtl ? "ArrowLeft" : "ArrowRight"]: (at + 1) % count,
      [rtl ? "ArrowRight" : "ArrowLeft"]: (at + count - 1) % count
    };
    const to = places[event.key];
    if (to === void 0) {
      return;
    }
    event.preventDefault();
    onChoose(kinds[to]);
    const tab = event.currentTarget.querySelectorAll('[role="tab"]')[to];
    tab.focus();
    tab.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, "onKeyDown");
  return /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-usetabs", role: "tablist", "aria-label": labels.hubv2_usage, onKeyDown, children: kinds.map((kind) => {
    const count = counts[kind];
    const one = count?.total === 1 && !count.partial ? "_one" : "";
    return /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        role: "tab",
        id: `${id}-${kind}`,
        "aria-selected": kind === chosen,
        "aria-controls": `${id}-list`,
        tabIndex: kind === chosen ? 0 : -1,
        className: "local-dimensions-hubv2-usetab",
        onClick: () => onChoose(kind),
        children: [
          labels[`hubv2_usage_${kind}${one}`],
          count ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-usetab-count", children: [
            " ",
            /* @__PURE__ */ jsxDEV(Floor, { labels, total: count.total, partial: count.partial }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
              lineNumber: 264,
              columnNumber: 38
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
            lineNumber: 263,
            columnNumber: 29
          }) : null
        ]
      },
      kind,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
        lineNumber: 258,
        columnNumber: 21
      }
    );
  }) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
    lineNumber: 253,
    columnNumber: 9
  });
}, "Tabs");
const CONTROL = "data-control";
const CHOSEN_TAB = '[role="tab"][aria-selected="true"]';
const useTabCounts = /* @__PURE__ */ __name((counts) => {
  const [own, setOwn] = useState({});
  const told = useRef({});
  const { courses, activities, templates } = counts;
  useEffect(() => {
    const now = { courses, activities, templates };
    Object.keys(now).forEach((kind) => {
      const [before, after] = [told.current[kind], now[kind]];
      if (!after) {
        return;
      }
      told.current[kind] = after;
      if (before && (before.total !== after.total || before.partial !== after.partial)) {
        setOwn((current) => ({ ...current, [kind]: void 0 }));
      }
    });
  }, [courses, activities, templates]);
  const take = useCallback((kind, count) => setOwn((current) => ({ ...current, [kind]: count })), []);
  return [{
    courses: own.courses ?? courses,
    activities: own.activities ?? activities,
    templates: own.templates ?? templates
  }, take];
}, "useTabCounts");
const UsageWindow = /* @__PURE__ */ __name((props) => {
  const { labels, rtl, competency, kinds, withheld, scoped, onCount, onAccess, onClose, onLostFocus } = props;
  const id = useId();
  const [state, send] = useReducer(windowReducer, props.kind, openWindow);
  const [counts, takeCount] = useTabCounts(props.counts);
  const heading = useRef(null);
  const field = useRef(null);
  const scroller = useRef(null);
  const sentinel = useRef(null);
  const parked = useRef(null);
  const drawn = useRef(0);
  const report = useRef({ onCount, onAccess, onClose });
  report.current = { onCount, onAccess, onClose };
  const rows = shownRows(state);
  const partial = isPartial(state);
  const next = nextStep(state);
  const step = next?.step;
  const waiting = state.status === "loading" || state.status === "more";
  const { ask, request } = state;
  useEffect(() => {
    track("usagewindow", readUsage([{ competencyid: competency.id, ...request, limitnum: PAGE }]).then(([answer]) => {
      send({ type: "answer", ask, answer, origin: window.location.origin });
      return null;
    })).catch(() => null);
  }, [ask, request, competency.id]);
  const { kind, status, group, before } = state;
  const readtotal = before.total + group.total;
  const firstgroup = group.from === 0;
  const unasked = request.query === "";
  useEffect(() => {
    if (status !== "ready" || !unasked) {
      return;
    }
    takeCount(kind, { total: readtotal, partial });
    if (firstgroup) {
      report.current.onCount(kind, { total: readtotal, partial });
    }
  }, [status, unasked, kind, readtotal, partial, firstgroup, takeCount]);
  const { access } = state;
  useEffect(() => {
    if (access !== null) {
      report.current.onAccess(kind, access);
    }
  }, [access, kind]);
  const [firstkind] = kinds;
  const offered = kinds.includes(kind);
  useEffect(() => {
    if (offered) {
      return;
    }
    if (firstkind) {
      send({ type: "tab", kind: firstkind });
    } else {
      report.current.onClose();
    }
  }, [offered, firstkind]);
  const { typed } = state;
  useEffect(() => {
    let done = /* @__PURE__ */ __name(() => void 0, "done");
    track("usagewindow", new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        send({ type: "find" });
        window.setTimeout(resolve, SETTLE_MS);
      }, typed === "" ? 0 : DEBOUNCE_MS);
      done = /* @__PURE__ */ __name(() => {
        window.clearTimeout(timer);
        resolve();
      }, "done");
    })).catch(() => null);
    return () => done();
  }, [typed]);
  useEffect(() => {
    const end = sentinel.current;
    if (!end || status !== "ready" || step !== "rows" || typeof IntersectionObserver === "undefined") {
      return void 0;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        send({ type: "more" });
      }
    }, { root: scroller.current });
    observer.observe(end);
    return () => observer.disconnect();
  }, [status, step, rows.length]);
  const twinOf = /* @__PURE__ */ __name((gone) => {
    const box = scroller.current;
    if (gone.getAttribute("role") === "tab") {
      return box?.closest('[role="dialog"]')?.querySelector(CHOSEN_TAB);
    }
    const control = gone.getAttribute(CONTROL);
    return control === null ? null : box?.querySelector(`[${CONTROL}="${control}"]`);
  }, "twinOf");
  const landing = /* @__PURE__ */ __name((gone, row) => twinOf(gone) ?? scroller.current?.querySelectorAll("tbody tr")[row]?.querySelector("a[href]") ?? scroller.current?.querySelector(`[${CONTROL}="again"]`) ?? scroller.current, "landing");
  const held = useHeldDialogue((gone) => {
    if (gone.isConnected) {
      return scroller.current;
    }
    const row = Math.min(drawn.current, rows.length);
    if (!waiting) {
      return landing(gone, row);
    }
    parked.current = { gone, row };
    return twinOf(gone) ?? scroller.current;
  });
  useLayoutEffect(() => {
    const wait = parked.current;
    if (wait && status === "loading") {
      wait.row = 0;
    }
    if (wait && !waiting) {
      parked.current = null;
      if (document.activeElement === scroller.current) {
        landing(wait.gone, wait.row)?.focus();
      }
    }
    drawn.current = rows.length;
  });
  useLayoutEffect(() => {
    if (status === "loading" && scroller.current) {
      scroller.current.scrollTop = 0;
    }
  }, [status, ask]);
  const clearSearch = /* @__PURE__ */ __name(() => {
    send({ type: "type", text: "" });
    field.current?.focus();
  }, "clearSearch");
  const order = orderOf(state);
  const name = labels[COLUMNS[state.kind][0]];
  const onward = /* @__PURE__ */ __name(() => next ? /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "btn btn-sm btn-outline-secondary",
      "data-control": next.step,
      "aria-disabled": waiting ? true : void 0,
      onClick: () => send({ type: "more" }),
      children: next.step === "rows" ? fill(labels.hubv2_loadmore, String(next.count)) : fillCount(labels, "hubv2_usage_readnext", next.count)
    },
    next.step,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
      lineNumber: 504,
      columnNumber: 9
    }
  ) : null, "onward");
  const readwords = { read: String(state.coursesread), total: String(state.coursestotal) };
  return /* @__PURE__ */ jsxDEV(
    Dialog,
    {
      labelledby: `${id}-title`,
      className: "local-dimensions-hubv2-dialog local-dimensions-hubv2-usagewin",
      initialFocus: heading,
      returnTo: "opener",
      onClose,
      onLostFocus,
      held,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-head", children: [
          /* @__PURE__ */ jsxDEV(
            "h2",
            {
              id: `${id}-title`,
              ref: heading,
              tabIndex: -1,
              className: "local-dimensions-hubv2-dialog-title",
              "data-region": "title",
              children: fill(labels.hubv2_usage_title, competency.shortname)
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
              lineNumber: 518,
              columnNumber: 17
            }
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "local-dimensions-hubv2-iconbtn",
              "aria-label": labels["core:closebuttontitle"],
              onClick: onClose,
              children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-xmark", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                lineNumber: 524,
                columnNumber: 21
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
              lineNumber: 522,
              columnNumber: 17
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
          lineNumber: 517,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(
          Tabs,
          {
            labels,
            id,
            kinds,
            chosen: state.kind,
            counts,
            rtl,
            onChoose: (each) => send({ type: "tab", kind: each })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
            lineNumber: 527,
            columnNumber: 13
          }
        ),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-usebar", children: [
          withheld.map((key) => /* @__PURE__ */ jsxDEV("p", { className: "text-muted small mb-0", children: labels[key] }, key, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
            lineNumber: 530,
            columnNumber: 40
          })),
          /* @__PURE__ */ jsxDEV("label", { className: "visually-hidden", htmlFor: `${id}-search`, children: labels[`hubv2_usage_search_${state.kind}`] }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
            lineNumber: 531,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-usefield", children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
              lineNumber: 535,
              columnNumber: 21
            }),
            /* @__PURE__ */ jsxDEV(
              "input",
              {
                ref: field,
                id: `${id}-search`,
                type: "search",
                className: "form-control",
                autoComplete: "off",
                maxLength: 100,
                placeholder: labels[`hubv2_usage_find_${state.kind}`],
                value: state.typed,
                onChange: (event) => send({ type: "type", text: event.target.value }),
                onKeyDown: (event) => {
                  if (event.key === "Escape" && state.typed !== "") {
                    event.preventDefault();
                    clearSearch();
                  }
                }
              },
              void 0,
              false,
              {
                fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                lineNumber: 536,
                columnNumber: 21
              }
            )
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
            lineNumber: 534,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
          lineNumber: 529,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV(
          "div",
          {
            ref: scroller,
            id: `${id}-list`,
            className: "local-dimensions-hubv2-uselist",
            role: "tabpanel",
            tabIndex: 0,
            "aria-labelledby": `${id}-${state.kind}`,
            "aria-busy": waiting ? true : void 0,
            children: [
              rows.length > 0 ? /* @__PURE__ */ jsxDEV(UsageTable, { labels, kind: state.kind, rows, label: labels[`hubv2_usage_${state.kind}`], sort: {
                order,
                busy: state.stale && waiting,
                head: /* @__PURE__ */ jsxDEV(
                  "button",
                  {
                    type: "button",
                    className: "local-dimensions-hubv2-usesort",
                    "data-control": "sort",
                    onClick: () => send({ type: "sort" }),
                    children: [
                      name,
                      order === "other" ? null : /* @__PURE__ */ jsxDEV(
                        "i",
                        {
                          className: `fa ${order === "descending" ? "fa-chevron-down" : "fa-chevron-up"}`,
                          "aria-hidden": "true"
                        },
                        void 0,
                        false,
                        {
                          fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                          lineNumber: 559,
                          columnNumber: 37
                        }
                      )
                    ]
                  },
                  void 0,
                  true,
                  {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                    lineNumber: 555,
                    columnNumber: 29
                  }
                )
              } }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                lineNumber: 551,
                columnNumber: 21
              }) : null,
              waiting && rows.length === 0 ? /* @__PURE__ */ jsxDEV(UsageSkeleton, { labels, lines: 6 }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                lineNumber: 566,
                columnNumber: 49
              }) : null,
              state.status === "ready" && rows.length === 0 ? /* @__PURE__ */ jsxDEV(Nothing, { labels, state, onward: onward(), onClear: clearSearch }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                lineNumber: 568,
                columnNumber: 21
              }) : null,
              state.status === "failed" ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-usefailed", children: [
                /* @__PURE__ */ jsxDEV("p", { className: "mb-2", children: labels.hubv2_usage_failed }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                  lineNumber: 572,
                  columnNumber: 25
                }),
                /* @__PURE__ */ jsxDEV(
                  "button",
                  {
                    type: "button",
                    className: "btn btn-sm btn-outline-secondary",
                    "data-control": "again",
                    onClick: () => send({ type: "again" }),
                    children: labels.hubv2_insights_retry
                  },
                  void 0,
                  false,
                  {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                    lineNumber: 573,
                    columnNumber: 25
                  }
                )
              ] }, void 0, true, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                lineNumber: 571,
                columnNumber: 21
              }) : null,
              rows.length > 0 && next && state.status !== "failed" ? /* @__PURE__ */ jsxDEV("div", { ref: sentinel, className: "local-dimensions-hubv2-useend", children: [
                next.step === "courses" ? /* @__PURE__ */ jsxDEV("span", { children: fillObject(labels.hubv2_usage_read, readwords) }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                  lineNumber: 581,
                  columnNumber: 52
                }) : null,
                onward()
              ] }, void 0, true, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
                lineNumber: 580,
                columnNumber: 21
              }) : null
            ]
          },
          void 0,
          true,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
            lineNumber: 548,
            columnNumber: 13
          }
        ),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-usefoot", children: [
          rows.length > 0 ? /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: shownWords(labels, state) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
            lineNumber: 588,
            columnNumber: 21
          }) : null,
          scoped ? /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.hubv2_usage_scoped }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
            lineNumber: 590,
            columnNumber: 27
          }) : null,
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", role: "status", children: spoken(labels, state) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
            lineNumber: 591,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
          lineNumber: 586,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/UsageWindow.tsx",
      lineNumber: 514,
      columnNumber: 9
    }
  );
}, "UsageWindow");
var UsageWindow_default = UsageWindow;
export {
  Floor,
  UsageWindow_default as default
};
//# sourceMappingURL=UsageWindow.dev.js.map
