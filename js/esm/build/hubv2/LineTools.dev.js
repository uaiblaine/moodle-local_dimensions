var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The toolbar of the relation's line that is open.
 *
 * It names the two, each name leading to its competency, and undoes the relation. A line that stands for several lists them, each
 * with its own undoing; the way to where they are is to open the branches. Where several lines were within reach of the press, or
 * one competency has several, it goes on to the next.
 *
 * It stands on the line's middle, outside React Flow, so that it keeps its size at any zoom, and is held inside what is seen of
 * the map; on a narrow page whose map is far out it stands at the map's foot (lineform.ts). Whoever goes on to the next line with
 * the pointer has the button under it still: the toolbar stays until the map moves. It takes the focus as it opens, since
 * nothing else says to a screen reader that a line was pressed: the lines are drawing alone. A relation is not undone before both
 * its names are there.
 *
 * @module     local_dimensions/hubv2/LineTools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment as Fragment2, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { shortcutAction } from "./commands";
import { DOUBLE_TIME } from "./gestures";
import { useHeldFocus } from "./heldfocus";
import { GAP, cornerOf, largestTools, roomOf, toolsForm, toolsPlace, toolsStay } from "./lineform";
import { CARD } from "./graph";
import { Name } from "./LensPanel";
import Popover from "./Popover";
import { pairName } from "./relationlines";
import { fill, fillCount, fillObject } from "./strings";
import { toolbarKey } from "./toolbarkeys";
import { measureMap, sameView } from "./useframing";
const PAGE = 20;
const BESIDE = '.local-dimensions-hubv2-canvas, [data-region="line-list"], [data-region="move-toast"]';
const useWidth = /* @__PURE__ */ __name((canvas, toolbar, foot) => {
  const [width, setWidth] = useState(() => (canvas.current?.clientWidth ?? 0) - 2 * GAP);
  useLayoutEffect(() => {
    const box = foot ? toolbar.current?.parentElement : canvas.current;
    if (!box) {
      return void 0;
    }
    const measure = /* @__PURE__ */ __name(() => setWidth(box.clientWidth - (foot ? 0 : 2 * GAP)), "measure");
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(box);
    return () => observer?.disconnect();
  }, [canvas, toolbar, foot]);
  return width;
}, "useWidth");
const usePlace = /* @__PURE__ */ __name((box, props, { shape, width: wide, stays }) => {
  const { rtl, open: { line, serial, round }, foot, stands, low, positions, canvas, read, subscribe } = props;
  const stood = useRef(null);
  const { width: most, height: tallest } = largestTools(wide, round.map(({ pairs, away }) => ({ several: pairs.length > 1, branches: away, next: true })), low);
  useLayoutEffect(() => {
    const element = box.current;
    if (foot || !element) {
      return void 0;
    }
    const place = /* @__PURE__ */ __name((view) => {
      const measure = measureMap(canvas.current, element);
      const seen = /* @__PURE__ */ __name((at) => ({ x: view.x + at.x * view.zoom, y: view.y + at.y * view.zoom }), "seen");
      if (measure) {
        const [size, room] = [{ width: element.offsetWidth, height: element.offsetHeight }, roomOf(measure)];
        const was = stood.current;
        const at = stays.current && was?.serial === serial && sameView(was.view, view) ? toolsStay(was.corner, size, room, rtl) : toolsPlace(seen(line.curve.middle), size, room, [line.from, line.to].filter((key) => positions[key]).map((key) => ({
          ...seen(positions[key]),
          width: CARD.width * view.zoom,
          height: CARD.height * view.zoom
        })), { largest: { width: most, height: tallest }, rtl });
        stood.current = { serial, view, corner: cornerOf(at, size, rtl) };
        element.style.left = `${at.x}px`;
        element.style.top = `${at.y}px`;
      }
    }, "place");
    place(read());
    const stop = subscribe(place);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => place(read()));
    observer?.observe(element);
    return () => {
      stop();
      observer?.disconnect();
    };
  }, [box, canvas, foot, stands, line, positions, read, shape, subscribe, serial, stays, rtl, most, tallest]);
}, "usePlace");
const NameButton = /* @__PURE__ */ __name(({ labels, known, onGo, ...rest }) => {
  const text = useRef(null);
  const [cut, setCut] = useState(false);
  const name = known?.name ?? "";
  useLayoutEffect(() => {
    const element = text.current;
    if (!element) {
      return void 0;
    }
    const measure = /* @__PURE__ */ __name(() => setCut(element.scrollWidth > element.clientWidth), "measure");
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(element);
    return () => observer?.disconnect();
  }, [name]);
  return /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      ...rest,
      className: "local-dimensions-hubv2-linetools-name",
      title: name || void 0,
      "aria-busy": known === null ? true : void 0,
      "aria-label": known === null ? labels["core:loading"] : fill(labels.hubv2_line_goto, name),
      "aria-disabled": known === null ? true : void 0,
      onClick: () => known !== null && onGo(),
      children: known === null ? /* @__PURE__ */ jsxDEV(Name, { name: null }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 227,
        columnNumber: 31
      }) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("span", { ref: text, className: "local-dimensions-hubv2-linetools-text", children: name }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
          lineNumber: 229,
          columnNumber: 21
        }),
        cut && known.idnumber !== "" ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linetools-id", children: known.idnumber }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
          lineNumber: 231,
          columnNumber: 27
        }) : null
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 228,
        columnNumber: 17
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
      lineNumber: 222,
      columnNumber: 9
    }
  );
}, "NameButton");
const heldKey = /* @__PURE__ */ __name((event) => {
  const held = event.repeat && (event.key === "Enter" || event.key === " ");
  if (held) {
    event.preventDefault();
  }
  return held;
}, "heldKey");
const isUndoKey = /* @__PURE__ */ __name((event) => shortcutAction(event, "map") === "undomove", "isUndoKey");
const BETWEEN = /* @__PURE__ */ jsxDEV("i", { className: "fa fa-arrows-left-right local-dimensions-hubv2-linetools-sign", "aria-hidden": "true" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
  lineNumber: 262,
  columnNumber: 17
});
const PairList = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    rtl,
    pairs,
    names,
    canmanage,
    out,
    onGo,
    onUndo,
    onList,
    onPressed,
    region = "line-list",
    id,
    anchor,
    title,
    onClose
  } = props;
  const [shown, setShown] = useState(PAGE);
  const list = useRef(null);
  const first = useRef(null);
  const at = useRef(0);
  const held = useHeldFocus(() => {
    const rows = [...list.current?.querySelectorAll("li") ?? []];
    const row = rows[Math.min(at.current, rows.length - 1)];
    return row?.querySelector(":scope > button") ?? row?.querySelector("button") ?? null;
  });
  const visible = pairs.slice(0, shown);
  const latest = useRef(onList);
  latest.current = onList;
  const key = visible.map((pair) => pair.join("-")).join();
  useEffect(() => {
    latest.current(key.split(",").map((pair) => pair.split("-").map(Number)));
  }, [key]);
  return /* @__PURE__ */ jsxDEV(
    Popover,
    {
      label: title,
      region,
      id,
      anchor,
      width: 400,
      listroom: 120,
      initialFocus: first,
      rtl,
      head: /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linelist-title", children: /* @__PURE__ */ jsxDEV("bdi", { children: title }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 298,
        columnNumber: 72
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 298,
        columnNumber: 19
      }),
      passes: isUndoKey,
      onClose,
      foot: names.failed || pairs.length > shown ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-useend", children: [
        names.failed ? /* @__PURE__ */ jsxDEV("span", { role: "alert", children: labels.hubv2_line_unread }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
          lineNumber: 301,
          columnNumber: 37
        }) : null,
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "btn btn-sm btn-outline-secondary",
            onClick: () => names.failed ? names.retry() : setShown(shown + PAGE),
            children: names.failed ? labels.hubv2_insights_retry : fill(labels.hubv2_loadmore, String(Math.min(PAGE, pairs.length - shown)))
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
            lineNumber: 302,
            columnNumber: 21
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 300,
        columnNumber: 17
      }) : void 0,
      children: /* @__PURE__ */ jsxDEV(
        "ul",
        {
          ref: list,
          className: "local-dimensions-hubv2-linelist list-unstyled mb-0",
          onKeyDown: heldKey,
          onClickCapture: onPressed,
          ...held,
          children: visible.map((pair, index) => {
            const [a, b] = [names.of(pair[0]), names.of(pair[1])];
            const waits = a === null || b === null || out.has(pairName(...pair));
            return /* @__PURE__ */ jsxDEV("li", { ref: index === 0 ? (row) => {
              first.current = row?.querySelector(canmanage ? ":scope > button" : "button") ?? null;
            } : void 0, onFocus: () => {
              at.current = index;
            }, children: [
              /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linelist-pair", children: [
                /* @__PURE__ */ jsxDEV(NameButton, { labels, known: a, onGo: () => onGo(pair[0]) }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
                  lineNumber: 322,
                  columnNumber: 33
                }),
                BETWEEN,
                /* @__PURE__ */ jsxDEV(NameButton, { labels, known: b, onGo: () => onGo(pair[1]) }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
                  lineNumber: 324,
                  columnNumber: 33
                })
              ] }, void 0, true, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
                lineNumber: 321,
                columnNumber: 29
              }),
              canmanage ? /* @__PURE__ */ jsxDEV(
                "button",
                {
                  type: "button",
                  className: "local-dimensions-hubv2-iconbtn",
                  "aria-disabled": waits ? true : void 0,
                  title: labels.hubv2_line_undo,
                  "aria-label": a && b ? fillObject(labels.hubv2_line_undo_of, { a: a.name, b: b.name }) : labels.hubv2_line_undo,
                  onClick: (event) => !waits && event.detail < 2 && onUndo(pair),
                  children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-link-slash", "aria-hidden": "true" }, void 0, false, {
                    fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
                    lineNumber: 334,
                    columnNumber: 37
                  })
                },
                void 0,
                false,
                {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
                  lineNumber: 327,
                  columnNumber: 33
                }
              ) : null
            ] }, pair.join("-"), true, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
              lineNumber: 316,
              columnNumber: 25
            });
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
          lineNumber: 310,
          columnNumber: 13
        }
      )
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
      lineNumber: 297,
      columnNumber: 9
    }
  );
}, "PairList");
const lineName = /* @__PURE__ */ __name((labels, { pairs }, names) => {
  if (pairs.length > 1) {
    return fillCount(labels, "hubv2_line_away", pairs.length);
  }
  const [a, b] = pairs[0].map((id) => names.of(id));
  return a && b ? fillObject(labels.hubv2_line_name, { a: a.name, b: b.name }) : null;
}, "lineName");
const toolsOf = /* @__PURE__ */ __name(({ open: { line, among }, names, canmanage }) => {
  const several = line.pairs.length > 1;
  const named = !several && !names.failed;
  const offered = [
    ["a", named],
    ["b", named],
    ["list", several],
    ["retry", !several && names.failed],
    ["branches", line.away],
    ["undo", named && canmanage],
    ["next", among.length > 1]
  ];
  return offered.filter(([, on]) => on).map(([tool]) => tool);
}, "toolsOf");
const Acts = /* @__PURE__ */ __name((props) => {
  const { labels, open: { line, among, index }, names, onUndo, onBranches, onNext, tools, form, waits, part } = props;
  const place = fillObject(labels.hubv2_a11y_position, { position: String(index + 1), total: String(among.length) });
  const each = {
    retry: /* @__PURE__ */ jsxDEV(Fragment2, { children: [
      /* @__PURE__ */ jsxDEV("span", { role: "alert", className: "local-dimensions-hubv2-linetools-wrong", children: labels.hubv2_line_unread }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 393,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("button", { type: "button", ...part("retry"), className: "btn btn-sm btn-outline-secondary", onClick: names.retry, children: labels.hubv2_insights_retry }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 394,
        columnNumber: 17
      })
    ] }, "retry", true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
      lineNumber: 392,
      columnNumber: 13
    }),
    branches: /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        ...part("branches"),
        title: form.icons ? labels.hubv2_line_open : void 0,
        className: "btn btn-sm btn-outline-secondary",
        onClick: onBranches,
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-folder-tree", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
            lineNumber: 402,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { className: form.icons ? "visually-hidden" : void 0, children: labels.hubv2_line_open }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
            lineNumber: 403,
            columnNumber: 17
          })
        ]
      },
      "branches",
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 400,
        columnNumber: 13
      }
    ),
    undo: /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        ...part("undo"),
        className: "btn btn-sm btn-outline-secondary",
        "aria-disabled": waits ? true : void 0,
        onClick: () => !waits && onUndo(line.pairs[0]),
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-link-slash", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
            lineNumber: 409,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_line_undo }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
            lineNumber: 410,
            columnNumber: 17
          })
        ]
      },
      "undo",
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 407,
        columnNumber: 13
      }
    ),
    next: /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        ...part("next"),
        title: labels.hubv2_line_next,
        className: "local-dimensions-hubv2-iconbtn local-dimensions-hubv2-linetools-next",
        "aria-label": `${place}, ${labels.hubv2_line_next}`,
        onClick: onNext,
        children: [
          /* @__PURE__ */ jsxDEV("bdi", { "aria-hidden": "true", children: place }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
            lineNumber: 417,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-right local-dimensions-hubv2-chevron", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
            lineNumber: 418,
            columnNumber: 17
          })
        ]
      },
      "next",
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 414,
        columnNumber: 13
      }
    )
  };
  const shown = tools.filter((tool) => each[tool]);
  return shown.length > 0 ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linetools-acts", children: shown.map((tool) => each[tool]) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
    lineNumber: 424,
    columnNumber: 11
  }) : null;
}, "Acts");
const LineTools = /* @__PURE__ */ __name((props) => {
  const { labels, rtl, open, names, out, foot, low, canvas, onGo, onNext, onPressed } = props;
  const { line, serial } = open;
  const box = useRef(null);
  const listid = useId();
  const [anchor, setAnchor] = useState(null);
  const several = line.pairs.length > 1;
  const [first] = line.pairs;
  const ends = several ? [null, null] : [names.of(first[0]), names.of(first[1])];
  const tools = toolsOf(props);
  const width = useWidth(canvas, box, foot);
  const form = toolsForm(width, { several, branches: tools.includes("branches"), next: tools.includes("next") }, low);
  const [chosen, choose] = useState(null);
  const main = ["list", "undo", "retry", "a"].find((tool) => tools.includes(tool));
  const stop = chosen !== null && tools.includes(chosen) ? chosen : main;
  const find = /* @__PURE__ */ __name((tool) => box.current?.querySelector(`[data-tool="${tool}"]`) ?? null, "find");
  const held = useHeldFocus(() => find(main));
  const stays = useRef(false);
  usePlace(box, props, { shape: `${form.stacked}${form.icons}${tools.join()}`, width, stays });
  const { onAway, claims } = props;
  const away = useRef(onAway);
  away.current = onAway;
  useEffect(() => {
    const onPointer = /* @__PURE__ */ __name((event) => {
      if (!event.target.closest(BESIDE)) {
        away.current();
      }
    }, "onPointer");
    document.addEventListener("pointerdown", onPointer, true);
    return () => document.removeEventListener("pointerdown", onPointer, true);
  }, []);
  const latest = useRef(main);
  latest.current = main;
  const since = useRef(0);
  const claim = useRef(claims);
  claim.current = claims;
  useEffect(() => {
    if (claim.current(serial)) {
      since.current = performance.now();
      stays.current = false;
      choose(null);
      box.current?.querySelector(`[data-tool="${latest.current}"]`)?.focus({ preventScroll: true });
    }
  }, [serial]);
  useEffect(() => {
    setAnchor(null);
    if (document.activeElement === document.body) {
      box.current?.querySelector(`[data-tool="${latest.current}"]`)?.focus({ preventScroll: true });
    }
  }, [line.key, several]);
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    if (heldKey(event)) {
      return;
    }
    const next = toolbarKey(tools.length, tools.indexOf(stop), event, rtl);
    if (next !== null) {
      event.preventDefault();
      find(tools[next])?.focus();
    }
  }, "onKeyDown");
  const part = /* @__PURE__ */ __name((tool) => ({ "data-tool": tool, tabIndex: tool === stop ? 0 : -1, onFocus: choose.bind(null, tool) }), "part");
  const waits = ends.includes(null) || !several && out.has(pairName(...first));
  const title = lineName(labels, line, names) ?? labels[names.failed ? "hubv2_line_unread" : "core:loading"];
  const looks = [
    "local-dimensions-hubv2-linetools",
    form.stacked && "local-dimensions-hubv2-linetools--stacked",
    foot && "local-dimensions-hubv2-linetools--foot"
  ];
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      "div",
      {
        ref: box,
        role: "toolbar",
        "aria-label": title,
        "data-region": "line-tools",
        dir: rtl ? "rtl" : void 0,
        className: looks.filter(Boolean).join(" "),
        onKeyDown,
        onClickCapture: (event) => {
          if (event.detail > 1 && event.timeStamp - since.current < DOUBLE_TIME) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          onPressed(event);
        },
        ...held,
        children: [
          tools.includes("retry") ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-linetools-names", children: several ? /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              ...part("list"),
              className: "local-dimensions-hubv2-linetools-list",
              "aria-haspopup": "dialog",
              "aria-expanded": anchor !== null,
              "aria-controls": anchor ? listid : void 0,
              onClick: (event) => setAnchor(anchor ? null : event.currentTarget),
              children: [
                /* @__PURE__ */ jsxDEV("i", { className: "fa fa-share-nodes", "aria-hidden": "true" }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
                  lineNumber: 549,
                  columnNumber: 29
                }),
                /* @__PURE__ */ jsxDEV("bdi", { children: title }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
                  lineNumber: 550,
                  columnNumber: 29
                }),
                /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-down local-dimensions-hubv2-linetools-open", "aria-hidden": "true" }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
                  lineNumber: 551,
                  columnNumber: 29
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
              lineNumber: 546,
              columnNumber: 25
            }
          ) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
            /* @__PURE__ */ jsxDEV(NameButton, { labels, known: ends[0], onGo: () => onGo(first[0]), ...part("a") }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
              lineNumber: 555,
              columnNumber: 29
            }),
            BETWEEN,
            /* @__PURE__ */ jsxDEV(NameButton, { labels, known: ends[1], onGo: () => onGo(first[1]), ...part("b") }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
              lineNumber: 557,
              columnNumber: 29
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
            lineNumber: 554,
            columnNumber: 25
          }) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
            lineNumber: 544,
            columnNumber: 51
          }),
          /* @__PURE__ */ jsxDEV(Acts, { ...props, tools, form, waits, part, onNext: (event) => {
            stays.current = event.detail > 0;
            onNext();
          } }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
            lineNumber: 561,
            columnNumber: 17
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 532,
        columnNumber: 13
      }
    ),
    anchor && several ? /* @__PURE__ */ jsxDEV(
      PairList,
      {
        ...props,
        pairs: line.pairs,
        id: listid,
        anchor,
        title,
        onClose: () => setAnchor(null)
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
        lineNumber: 567,
        columnNumber: 19
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LineTools.tsx",
    lineNumber: 531,
    columnNumber: 9
  });
}, "LineTools");
var LineTools_default = LineTools;
export {
  PAGE,
  PairList,
  LineTools_default as default,
  isUndoKey,
  lineName
};
//# sourceMappingURL=LineTools.dev.js.map
