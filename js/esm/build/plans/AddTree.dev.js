var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The rows of the window that adds competencies: a structure's tree, whose levels are read as they are opened, or what a text
 * found, by structure and with the way to each.
 *
 * It is a tree with one Tab stop that picks several, as the Competencies tab's is for a manager: a press on a row, Space and Enter
 * pick it, with Shift the rows from the last one, and the arrows open and close its branches. One the template has is there, off,
 * and says so. The box is a picture of what the row says by itself.
 *
 * What reads on at a list's end is a row, so that the keys reach it; the first level's goes on by itself as it comes into sight.
 *
 * @module     local_dimensions/plans/AddTree
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { heldKey } from "../hubv2/gestures";
import { clickGesture, pickGesture } from "../hubv2/multiselect";
import { fill } from "../hubv2/strings";
import { SLOW } from "../hubv2/useslowly";
import { courseWords, keyOf, pickable } from "./addlists";
import { bandOf } from "./CompetencyRow";
const ID = "local-dimensions-plans-add";
const LEVEL = "--local-dimensions-plans-add-level";
const sideways = /* @__PURE__ */ __name((row, next, inwards) => {
  const open = row.kind === "choice" ? row.open : null;
  if (row.kind === "choice" && open === !inwards) {
    return { kind: "branch" };
  }
  const out = row.kind === "wait" ? null : row.parent;
  return { kind: "go", to: inwards ? open && next || void 0 : out ?? void 0 };
}, "sideways");
const keyAct = /* @__PURE__ */ __name((key, walk, at, rtl) => {
  const gesture = pickGesture(key);
  if (gesture === "up" || gesture === "down") {
    return { kind: "extend", by: gesture === "up" ? -1 : 1 };
  }
  if (gesture === "level") {
    return { kind: "pick", how: "level" };
  }
  if (key.ctrlKey || key.metaKey || key.altKey) {
    return null;
  }
  if (key.key === " " || key.key === "Enter") {
    return { kind: "pick", how: key.shiftKey ? "range" : "one" };
  }
  const steps = {
    ArrowDown: { kind: "go", to: walk[at + 1]?.key },
    ArrowUp: { kind: "go", to: walk[at - 1]?.key },
    Home: { kind: "go", to: walk[0].key },
    End: { kind: "go", to: walk[walk.length - 1].key },
    ArrowRight: sideways(walk[at], walk[at + 1]?.key, !rtl),
    ArrowLeft: sideways(walk[at], walk[at + 1]?.key, rtl)
  };
  return key.shiftKey ? null : steps[key.key] ?? null;
}, "keyAct");
const deep = /* @__PURE__ */ __name((level) => ({ [LEVEL]: level - 1 }), "deep");
const Chevron = /* @__PURE__ */ __name(({ open, onPress }) => open === null ? /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-otoggle", "aria-hidden": "true" }, void 0, false, {
  fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
  lineNumber: 151,
  columnNumber: 7
}) : /* @__PURE__ */ jsxDEV(
  "span",
  {
    className: "local-dimensions-hubv2-otoggle local-dimensions-hubv2-otoggle-on",
    "aria-hidden": "true",
    "data-control": "branch",
    onClick: (event) => {
      event.stopPropagation();
      onPress();
    },
    children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${open ? "fa-chevron-down" : "fa-chevron-right local-dimensions-hubv2-chevron"}` }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
      lineNumber: 157,
      columnNumber: 13
    })
  },
  void 0,
  false,
  {
    fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
    lineNumber: 152,
    columnNumber: 9
  }
), "Chevron");
const Facts = /* @__PURE__ */ __name(({ labels, id, idnumber, way }) => idnumber === "" && way === "" ? null : /* @__PURE__ */ jsxDEV("span", { id, className: "local-dimensions-plans-addfacts", children: [
  idnumber === "" ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
      labels["core:idnumber"],
      " "
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
      lineNumber: 171,
      columnNumber: 19
    }),
    /* @__PURE__ */ jsxDEV("bdi", { children: idnumber }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
      lineNumber: 171,
      columnNumber: 86
    })
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
    lineNumber: 171,
    columnNumber: 17
  }),
  idnumber !== "" && way !== "" ? " \xB7 " : null,
  way === "" ? null : /* @__PURE__ */ jsxDEV("bdi", { children: way }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
    lineNumber: 174,
    columnNumber: 34
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
  lineNumber: 169,
  columnNumber: 9
}), "Facts");
const ChoiceRow = /* @__PURE__ */ __name((props) => {
  const { labels, row, inside, picked, access, still, active, found, onPress, onChevron } = props;
  const { choice: { id, shortname, idnumber, path, bgcolor, coursecount }, level, at, of, open } = row;
  const isin = inside.has(id);
  const ispicked = picked.includes(id);
  const band = bandOf(bgcolor);
  const way = found ? path : "";
  const end = isin ? labels.hubplans_add_already : courseWords(labels, coursecount, access);
  const described = [...idnumber + way === "" ? [] : [`${ID}-${id}-facts`], ...end === "" ? [] : [`${ID}-${id}-end`]];
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      role: "treeitem",
      "data-key": row.key,
      tabIndex: active ? 0 : -1,
      "aria-level": level,
      "aria-posinset": at,
      "aria-setsize": of,
      "aria-expanded": open ?? void 0,
      "aria-selected": isin ? void 0 : ispicked,
      "aria-disabled": isin || still ? true : void 0,
      "aria-labelledby": `${ID}-${id}-name`,
      "aria-describedby": described.join(" ") || void 0,
      style: deep(level),
      onClick: onPress,
      className: ["local-dimensions-plans-addrow", ...isin ? ["local-dimensions-plans-addrow--in"] : []].join(" "),
      children: [
        found ? null : /* @__PURE__ */ jsxDEV(Chevron, { open, onPress: onChevron }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
          lineNumber: 199,
          columnNumber: 29
        }),
        /* @__PURE__ */ jsxDEV(
          "input",
          {
            type: "checkbox",
            className: "form-check-input local-dimensions-plans-addbox",
            tabIndex: -1,
            "aria-hidden": "true",
            checked: isin || ispicked,
            disabled: isin,
            readOnly: true
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
            lineNumber: 200,
            columnNumber: 13
          }
        ),
        /* @__PURE__ */ jsxDEV("span", { className: `${band.className} local-dimensions-plans-cband`, style: band.style, "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
          lineNumber: 202,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-addwords", children: [
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-addtext", children: [
            /* @__PURE__ */ jsxDEV("span", { id: `${ID}-${id}-name`, className: "local-dimensions-plans-addname", children: shortname }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
              lineNumber: 205,
              columnNumber: 21
            }),
            /* @__PURE__ */ jsxDEV(Facts, { labels, id: `${ID}-${id}-facts`, idnumber, way }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
              lineNumber: 206,
              columnNumber: 21
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
            lineNumber: 204,
            columnNumber: 17
          }),
          end === "" ? null : /* @__PURE__ */ jsxDEV("span", { id: `${ID}-${id}-end`, className: "local-dimensions-plans-addend", children: end }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
            lineNumber: 208,
            columnNumber: 38
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
          lineNumber: 203,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
      lineNumber: 194,
      columnNumber: 9
    }
  );
}, "ChoiceRow");
const MoreRow = /* @__PURE__ */ __name(({ labels, row, active, endRef, onPress }) => {
  const { failed, whose, left, reading, level } = row;
  const lost = whose ? fill(labels.hubv2_branch_failed, whose) : labels.hubv2_more_failed;
  const words = failed === null ? fill(labels.hubv2_loadmore, String(left)) : labels.hubv2_insights_retry;
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: endRef,
      role: "treeitem",
      "data-key": row.key,
      tabIndex: active ? 0 : -1,
      "aria-level": level,
      style: deep(level),
      "aria-disabled": reading ? true : void 0,
      className: "local-dimensions-plans-addrow local-dimensions-plans-addmore",
      onClick: onPress,
      children: [
        failed === null ? null : /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-addlost", children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
            lineNumber: 232,
            columnNumber: 21
          }),
          " ",
          failed === "" ? lost : failed,
          " "
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
          lineNumber: 231,
          columnNumber: 17
        }),
        reading ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
          lineNumber: 235,
          columnNumber: 24
        }) : null,
        /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-plans-addway", children: words }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
          lineNumber: 236,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
      lineNumber: 227,
      columnNumber: 9
    }
  );
}, "MoreRow");
const GreyRows = /* @__PURE__ */ __name(({ level, lines }) => {
  const [late, setLate] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setLate(true), SLOW);
    return () => window.clearTimeout(timer);
  }, []);
  return late ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-sk local-dimensions-plans-addgrey", "aria-hidden": "true", "aria-busy": "true", style: deep(level), children: Array.from({ length: lines }, (unused, line) => /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-sk-block" }, line, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
    lineNumber: 255,
    columnNumber: 60
  })) }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
    lineNumber: 254,
    columnNumber: 9
  }) : null;
}, "GreyRows");
const groupsOf = /* @__PURE__ */ __name((rows) => rows.reduce((groups, row) => {
  const last = groups[groups.length - 1];
  if (last && (row.kind !== "choice" || row.choice.structure === last.structure)) {
    last.rows.push(row);
  } else if (row.kind === "choice") {
    groups.push({ structure: row.choice.structure, name: row.choice.structurename, rows: [row] });
  }
  return groups;
}, []), "groupsOf");
const AddTree = /* @__PURE__ */ __name((props) => {
  const { labels, name, rows, asked, picked, inside, access, rtl, still, old, listRef, onPick, onToggle, onMore } = props;
  const found = asked.kind === "search";
  const list = keyOf(asked);
  const [stops, setStops] = useState({});
  const wanted = useRef(null);
  const end = useRef(null);
  const walk = rows.filter((row) => row.kind !== "wait");
  const stop = walk.find(({ key }) => key === stops[list])?.key ?? walk[0]?.key;
  const order = pickable(rows, inside);
  const choices = rows.flatMap((row) => row.kind === "choice" ? [row.choice] : []);
  const rowOf = /* @__PURE__ */ __name((key) => listRef.current?.querySelector(`[data-key="${CSS.escape(key ?? "")}"]`) ?? null, "rowOf");
  const go = /* @__PURE__ */ __name((key) => {
    if (key) {
      setStops((before) => ({ ...before, [list]: key }));
      rowOf(key)?.focus();
    }
  }, "go");
  const more = /* @__PURE__ */ __name((row) => {
    if (row.reading) {
      return;
    }
    if (row.whose !== null) {
      go(row.parent ?? void 0);
    } else {
      wanted.current = { list: row.key, after: walk[walk.indexOf(row) - 1].key };
    }
    onMore(row.asked);
  }, "more");
  useLayoutEffect(() => {
    const want = wanted.current;
    if (!want) {
      return;
    }
    const next = walk[walk.findIndex(({ key }) => key === want.after) + 1];
    const active = document.activeElement;
    if (active !== rowOf(want.list) && active !== document.body && active !== null) {
      wanted.current = null;
    } else if (next && next.key !== want.list) {
      wanted.current = null;
      go(next.key);
    } else if (!next) {
      wanted.current = null;
      go(walk[walk.length - 1]?.key);
    }
  });
  const last = rows[rows.length - 1];
  const goes = last?.kind === "more" && last.level === 1 && !last.reading && last.failed === null && !old;
  useEffect(() => {
    if (!goes || !end.current || typeof IntersectionObserver === "undefined") {
      return void 0;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) {
        onMore(asked);
      }
    }, { root: null });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [goes, rows.length, list]);
  const run = /* @__PURE__ */ __name((act, at) => {
    const row = walk[at];
    const id = row.kind === "choice" && !inside.has(row.choice.id) ? row.choice.id : null;
    if (act.kind === "go") {
      go(act.to);
    } else if (act.kind === "extend") {
      const to = walk[at + act.by];
      go(to?.key);
      if (to?.kind === "choice") {
        onPick({ kind: "range", id: to.choice.id, from: id }, order, choices);
      }
    } else if (row.kind === "more") {
      more(row);
    } else if (act.kind === "branch" && row.kind === "choice") {
      onToggle(row.choice);
    } else if (act.kind === "pick" && id !== null) {
      onPick(act.how === "range" ? { kind: "range", id, from: null } : { kind: act.how, id }, order, choices);
    }
  }, "run");
  const onKeyDown = /* @__PURE__ */ __name((event) => {
    const key = event.target.closest("[data-key]")?.dataset.key;
    const at = walk.findIndex((row) => row.key === key);
    const act = at < 0 || heldKey(event) ? null : keyAct(event, walk, at, rtl);
    if (act) {
      event.preventDefault();
      run(act, at);
    }
  }, "onKeyDown");
  const draw = /* @__PURE__ */ __name((row) => {
    if (row.kind === "wait") {
      return /* @__PURE__ */ jsxDEV(GreyRows, { level: row.level, lines: row.level === 1 ? 8 : 3 }, row.key, false, {
        fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
        lineNumber: 424,
        columnNumber: 20
      });
    }
    if (row.kind === "more") {
      return /* @__PURE__ */ jsxDEV(
        MoreRow,
        {
          labels,
          row,
          active: row.key === stop,
          endRef: row === last ? end : void 0,
          onPress: () => {
            go(row.key);
            more(row);
          }
        },
        row.key,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
          lineNumber: 428,
          columnNumber: 17
        }
      );
    }
    const { id } = row.choice;
    return /* @__PURE__ */ jsxDEV(
      ChoiceRow,
      {
        labels,
        row,
        picked,
        inside,
        access,
        still,
        active: row.key === stop,
        found,
        onPress: (event) => {
          go(row.key);
          onPick(
            clickGesture(event, true) === "extend" ? { kind: "range", id, from: null } : { kind: "one", id },
            order,
            choices
          );
        },
        onChevron: () => {
          go(row.key);
          onToggle(row.choice);
        }
      },
      row.key,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
        lineNumber: 437,
        columnNumber: 13
      }
    );
  }, "draw");
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      role: "tree",
      "aria-label": name,
      "aria-multiselectable": "true",
      onKeyDown,
      onMouseDown: (event) => event.shiftKey ? event.preventDefault() : void 0,
      className: ["local-dimensions-plans-addtree", ...old ? ["local-dimensions-plans-addtree--old"] : []].join(" "),
      children: found ? groupsOf(rows).map((group) => /* @__PURE__ */ jsxDEV("div", { role: "group", "aria-labelledby": `${ID}-of-${group.structure}`, children: [
        /* @__PURE__ */ jsxDEV("div", { id: `${ID}-of-${group.structure}`, className: "local-dimensions-plans-addgroup", children: group.name }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
          lineNumber: 457,
          columnNumber: 21
        }),
        group.rows.map(draw)
      ] }, group.structure, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
        lineNumber: 456,
        columnNumber: 17
      })) : rows.map(draw)
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/AddTree.tsx",
      lineNumber: 451,
      columnNumber: 9
    }
  );
}, "AddTree");
var AddTree_default = AddTree;
export {
  GreyRows,
  AddTree_default as default,
  keyAct
};
//# sourceMappingURL=AddTree.dev.js.map
