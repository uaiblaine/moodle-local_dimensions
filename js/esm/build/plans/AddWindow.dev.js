var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * "Add competencies to …": what a template may take, looked for in every structure or opened level by level in one, and added
 * several at a time.
 *
 * It draws and gives the focus; what is read is useaddlists.ts's, and what is picked and sent useadd.ts's. The picks stay whatever
 * is shown, and a button beside those of the window lists them in the place of the rows. The line over the buttons says what an
 * adding does to other people before it is done.
 *
 * It closes by itself once everything is in. With something picked, or a request out, it asks first.
 *
 * @module     local_dimensions/plans/AddWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { notifyError } from "../hubv2/amd";
import { useAskToLeave } from "../hubv2/askleave";
import { heldKey } from "../hubv2/gestures";
import { useHeldDialogue } from "../hubv2/heldfocus";
import { ListSearch, NoRows, Nothing } from "../hubv2/ListParts";
import { fill, fillCount } from "../hubv2/strings";
import { useAnnouncer } from "../hubv2/useannouncer";
import { useSlowly } from "../hubv2/useslowly";
import { LOW, useInSight } from "../hubv2/visibleheight";
import Window from "../hubv2/Window";
import { MOST, buttonWords, effectWords, endWords, keyOf, rowsOf, structureWords } from "./addlists";
import AddPicks from "./AddPicks";
import AddTree, { GreyRows } from "./AddTree";
import { useAdd } from "./useadd";
import { useAddLists } from "./useaddlists";
const isTouch = /* @__PURE__ */ __name(() => window.matchMedia?.("(pointer: coarse)").matches ?? false, "isTouch");
const AddBar = /* @__PURE__ */ __name(({ labels, id, lists, onType }) => /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-addbar", onKeyDown: (event) => {
  if (event.key === "Enter" && event.target.id === `${id}-find` && !heldKey(event)) {
    event.preventDefault();
    lists.enter();
  }
}, children: [
  /* @__PURE__ */ jsxDEV(ListSearch, { id: `${id}-find`, label: labels.hubplans_add_find, text: lists.text, onType }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
    lineNumber: 97,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-addof", children: [
    /* @__PURE__ */ jsxDEV("label", { className: "visually-hidden", htmlFor: `${id}-of`, children: labels.hubplans_add_structure }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
      lineNumber: 99,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "select",
      {
        id: `${id}-of`,
        className: "form-select",
        value: lists.structure,
        disabled: !lists.structures,
        onChange: (event) => lists.choose(Number(event.target.value)),
        children: [
          lists.searching || !lists.structures ? /* @__PURE__ */ jsxDEV("option", { value: 0, children: labels.hubplans_add_every }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
            lineNumber: 102,
            columnNumber: 57
          }) : null,
          (lists.structures ?? []).map((one) => /* @__PURE__ */ jsxDEV("option", { value: one.id, children: structureWords(one) }, one.id, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
            lineNumber: 103,
            columnNumber: 56
          }))
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
        lineNumber: 100,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
    lineNumber: 98,
    columnNumber: 9
  })
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
  lineNumber: 91,
  columnNumber: 5
}), "AddBar");
const InTheirPlace = /* @__PURE__ */ __name(({ labels, lists, onClear, onStructures }) => {
  const { structures, shown, structure } = lists;
  if (structures?.length === 0) {
    return /* @__PURE__ */ jsxDEV(Nothing, { icon: "fa-sitemap", words: labels.hubplans_add_nostructure, children: onStructures ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-secondary", onClick: onStructures, children: labels.hubplans_add_tostructures }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
      lineNumber: 123,
      columnNumber: 21
    }) : null }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
      lineNumber: 121,
      columnNumber: 13
    });
  }
  const list = shown ? lists.lists[keyOf(shown)] : void 0;
  const failed = shown ? list?.failed ?? null : lists.structuresfailed;
  if (failed !== null) {
    const name = structures?.find(({ id }) => id === structure)?.name ?? "";
    const lost = shown?.kind === "search" ? labels.hubv2_search_failed : fill(labels.hubv2_branch_failed, name);
    return /* @__PURE__ */ jsxDEV(Nothing, { icon: "fa-triangle-exclamation", words: failed || (shown ? lost : labels.hubplans_add_unread), children: /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "btn btn-sm btn-outline-secondary",
        onClick: () => shown ? lists.more(shown) : lists.again(),
        children: labels.hubv2_insights_retry
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
        lineNumber: 137,
        columnNumber: 17
      }
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
      lineNumber: 136,
      columnNumber: 13
    });
  }
  return list && list.total !== null ? /* @__PURE__ */ jsxDEV(
    NoRows,
    {
      labels,
      query: shown?.kind === "search" ? shown.query : "",
      words: labels.hubv2_empty_title,
      onClear
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
      lineNumber: 143,
      columnNumber: 9
    }
  ) : /* @__PURE__ */ jsxDEV(GreyRows, { level: 1, lines: 8 }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
    lineNumber: 145,
    columnNumber: 9
  });
}, "InTheirPlace");
const AddFoot = /* @__PURE__ */ __name((props) => {
  const { labels, listid, effectid, chosenRef, count, listed, islisting, stand, offers, onList, onCancel, onAdd } = props;
  const isready = stand === "idle" && count > 0 && count <= MOST;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    listed > 0 ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: chosenRef,
        type: "button",
        className: "local-dimensions-plans-addchosen",
        "aria-expanded": islisting,
        "aria-controls": islisting ? listid : void 0,
        onClick: onList,
        children: [
          fillCount(labels, "hubplans_add_chosen", listed),
          /* @__PURE__ */ jsxDEV("i", { className: `fa ${islisting ? "fa-chevron-down" : "fa-chevron-up"}`, "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
            lineNumber: 182,
            columnNumber: 21
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
        lineNumber: 179,
        columnNumber: 17
      }
    ) : null,
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: onCancel, children: labels["core:cancel"] }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
      lineNumber: 185,
      columnNumber: 13
    }),
    offers ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "btn btn-primary",
        "aria-disabled": isready ? void 0 : true,
        "aria-describedby": effectid,
        onKeyDown: heldKey,
        onClick: onAdd,
        children: [
          stand === "out" ? /* @__PURE__ */ jsxDEV("span", { className: "spinner-border spinner-border-sm me-2", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
            lineNumber: 189,
            columnNumber: 40
          }) : null,
          buttonWords(labels, count)
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
        lineNumber: 187,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
    lineNumber: 177,
    columnNumber: 9
  });
}, "AddFoot");
const Said = /* @__PURE__ */ __name(({ labels, words, lost, onAgain }) => words === "" ? null : /* @__PURE__ */ jsxDEV("div", { className: `local-dimensions-plans-addsaid${lost ? " local-dimensions-plans-addsaid--lost" : ""}`, children: [
  /* @__PURE__ */ jsxDEV("i", { className: "fa fa-triangle-exclamation", "aria-hidden": "true" }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
    lineNumber: 207,
    columnNumber: 9
  }),
  /* @__PURE__ */ jsxDEV("span", { children: words }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
    lineNumber: 208,
    columnNumber: 9
  }),
  onAgain ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-secondary", onClick: onAgain, children: labels.hubv2_move_readagain }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
    lineNumber: 210,
    columnNumber: 13
  }) : null
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
  lineNumber: 206,
  columnNumber: 5
}), "Said");
const saidOf = /* @__PURE__ */ __name((labels, { stand, fault, told }) => {
  if (stand === "unknown") {
    return labels.hubplans_add_unknown;
  }
  if (told && told.not > 0) {
    return endWords(labels, {
      added: Array.from({ length: told.added }, () => 0),
      found: [],
      not: told.not,
      unknown: false,
      order: null
    });
  }
  return fault === "" ? labels.hubplans_add_refused : fault ?? "";
}, "saidOf");
const useToldLists = /* @__PURE__ */ __name((labels, lists, announce) => {
  const { shown, waiting } = lists;
  const key = shown ? keyOf(shown) : "";
  const total = shown?.kind === "search" && !waiting ? lists.lists[key]?.total ?? null : null;
  const isreading = Object.values(lists.lists).some(({ reading, total: count }) => reading && count === null);
  const slowly = useSlowly(waiting ? labels.hubv2_search_waiting : isreading && labels["core:loading"] || "");
  useEffect(() => {
    if (total !== null) {
      announce(fillCount(labels, "hubv2_searchresults", total));
    }
  }, [key, total]);
  useEffect(() => {
    if (slowly !== "") {
      announce(slowly);
    }
  }, [slowly]);
}, "useToldLists");
const useLow = /* @__PURE__ */ __name((box) => {
  const [low, setLow] = useState(false);
  useInSight(() => setLow(box.current?.closest(`.${LOW}`) !== null));
  return low;
}, "useLow");
const AddWindow = /* @__PURE__ */ __name((props) => {
  const { labels, rtl, template, access, requests, onClose, onChanged, onLate, onStructures, onLostFocus } = props;
  const id = useId();
  const box = useRef(null);
  const list = useRef(null);
  const chosen = useRef(null);
  const low = useLow(box);
  const [listing, setListing] = useState(false);
  const leave = useAskToLeave(labels);
  const { words, announce } = useAnnouncer();
  const lists = useAddLists(requests, template.id, template.competencies);
  const add = useAdd({
    templateid: template.id,
    requests,
    inside: template.competencies.map((one) => one.id),
    onChanged,
    onDone: onClose,
    onLate,
    answered: leave.answered
  });
  const { structures, shown } = lists;
  const { picked, refused, stand } = add;
  const count = picked.ids.length;
  const held = count + refused.length;
  const key = shown ? keyOf(shown) : "";
  const none = structures !== null && structures.length === 0;
  const islisting = listing && held > 0;
  useToldLists(labels, lists, announce);
  const field = /* @__PURE__ */ __name(() => document.getElementById(`${id}-find`), "field");
  const title = /* @__PURE__ */ __name(() => box.current?.closest('[role="dialog"]')?.querySelector('[data-region="title"]') ?? null, "title");
  useEffect(() => {
    if (!isTouch()) {
      field()?.focus();
    }
  }, []);
  const said = saidOf(labels, add);
  useEffect(() => {
    if (said !== "") {
      announce(said);
    }
  }, [said, add.told, announce]);
  useEffect(() => {
    if (refused.length > 0) {
      setListing(true);
    }
  }, [add.told]);
  const before = useRef(0);
  useEffect(() => {
    if (Math.abs(count - before.current) > 1 && count > 0) {
      announce(fillCount(labels, "hubplans_add_chosen", count) + (count > MOST ? `. ${fill(labels.hubplans_add_most, String(MOST))}` : ""));
    }
    before.current = count;
  }, [count]);
  const scrolled = useRef({});
  useLayoutEffect(() => {
    if (list.current && !islisting) {
      list.current.scrollTop = scrolled.current[key] ?? 0;
    }
  }, [key, islisting]);
  const crossed = useRef(0);
  const keep = useHeldDialogue((gone) => {
    const crosses = box.current?.querySelectorAll('[data-control="letgo"]') ?? [];
    return (gone.dataset.control === "letgo" ? crosses[crossed.current] ?? crosses[crossed.current - 1] : null) ?? (islisting ? chosen.current : list.current?.querySelector('[role="treeitem"][tabindex="0"]')) ?? (isTouch() ? null : field()) ?? title();
  });
  const dismiss = /* @__PURE__ */ __name(() => {
    if (stand === "idle" && count === 0) {
      onClose(add.end());
      return;
    }
    leave.ask(stand !== "idle").then((yes) => yes ? onClose(add.end()) : void 0).catch(notifyError);
  }, "dismiss");
  const clear = /* @__PURE__ */ __name(() => {
    lists.type("");
    field()?.focus();
  }, "clear");
  const onEscape = /* @__PURE__ */ __name((event) => {
    if (event.key !== "Escape" || !(islisting || lists.text !== "")) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (islisting) {
      setListing(false);
      chosen.current?.focus();
    } else {
      clear();
    }
  }, "onEscape");
  const rows = shown ? rowsOf(lists.lists, shown, lists.open) : [];
  const effect = `${id}-effect`;
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("div", { hidden: true, ...keep, onKeyDownCapture: onEscape, children: /* @__PURE__ */ jsxDEV(
      Window,
      {
        labels,
        title: fill(labels.hubplans_add_title, template.name),
        busy: false,
        width: "medium",
        fits: low,
        onDismiss: dismiss,
        onLostFocus,
        fault: none ? void 0 : /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-addlines", children: [
          /* @__PURE__ */ jsxDEV(
            Said,
            {
              labels,
              words: said,
              lost: stand === "idle" && add.fault !== null,
              onAgain: stand === "unknown" ? add.readAgain : void 0
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
              lineNumber: 419,
              columnNumber: 29
            }
          ),
          /* @__PURE__ */ jsxDEV("p", { id: effect, className: "local-dimensions-plans-addeffect", children: [
            /* @__PURE__ */ jsxDEV("i", { className: "fa fa-plus", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
              lineNumber: 422,
              columnNumber: 33
            }),
            /* @__PURE__ */ jsxDEV("span", { children: effectWords(labels, template.activeplans) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
              lineNumber: 423,
              columnNumber: 33
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
            lineNumber: 421,
            columnNumber: 29
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
          lineNumber: 418,
          columnNumber: 25
        }),
        foot: /* @__PURE__ */ jsxDEV(
          AddFoot,
          {
            labels,
            listid: `${id}-chosen`,
            effectid: effect,
            chosenRef: chosen,
            count,
            listed: held,
            islisting,
            stand,
            offers: !none,
            onList: () => setListing(!islisting),
            onCancel: dismiss,
            onAdd: add.send
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
            lineNumber: 428,
            columnNumber: 25
          }
        ),
        children: /* @__PURE__ */ jsxDEV("div", { ref: box, className: `local-dimensions-plans-add${low ? " local-dimensions-plans-add--low" : ""}`, children: [
          none ? null : /* @__PURE__ */ jsxDEV(AddBar, { labels, id, lists, onType: (text) => {
            setListing(false);
            lists.type(text);
          } }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
            lineNumber: 434,
            columnNumber: 29
          }),
          /* @__PURE__ */ jsxDEV(
            "div",
            {
              ref: list,
              className: "local-dimensions-hubv2-uselist local-dimensions-plans-addlist",
              hidden: islisting,
              onScroll: (event) => {
                scrolled.current[key] = event.currentTarget.scrollTop;
              },
              children: shown && rows.some((row) => row.kind === "choice") ? /* @__PURE__ */ jsxDEV(
                AddTree,
                {
                  labels,
                  rows,
                  asked: shown,
                  picked: picked.ids,
                  inside: add.inside,
                  name: labels["core_competency:competencies"],
                  access,
                  rtl,
                  still: stand !== "idle",
                  old: lists.waiting,
                  listRef: list,
                  onPick: add.pick,
                  onToggle: lists.toggle,
                  onMore: lists.more
                },
                void 0,
                false,
                {
                  fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
                  lineNumber: 444,
                  columnNumber: 33
                }
              ) : /* @__PURE__ */ jsxDEV(InTheirPlace, { labels, lists, onClear: clear, onStructures }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
                lineNumber: 449,
                columnNumber: 33
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
              lineNumber: 439,
              columnNumber: 25
            }
          ),
          islisting ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-uselist local-dimensions-plans-addlist", children: /* @__PURE__ */ jsxDEV(
            AddPicks,
            {
              labels,
              id: `${id}-chosen`,
              picked,
              known: add.known,
              refused,
              name: fillCount(labels, "hubplans_add_chosen", held),
              still: stand !== "idle",
              onLetGo: (one) => {
                crossed.current = [...refused.map((each) => each.id), ...picked.ids].indexOf(one);
                add.letGo(one);
              }
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
              lineNumber: 454,
              columnNumber: 33
            }
          ) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
            lineNumber: 453,
            columnNumber: 29
          }) : null,
          /* @__PURE__ */ jsxDEV("p", { className: "visually-hidden", role: "status", children: words }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
            lineNumber: 462,
            columnNumber: 25
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
          lineNumber: 432,
          columnNumber: 21
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
        lineNumber: 415,
        columnNumber: 17
      }
    ) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
      lineNumber: 414,
      columnNumber: 13
    }),
    leave.layer
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/plans/AddWindow.tsx",
    lineNumber: 412,
    columnNumber: 9
  });
}, "AddWindow");
var AddWindow_default = AddWindow;
export {
  AddWindow_default as default
};
//# sourceMappingURL=AddWindow.dev.js.map
