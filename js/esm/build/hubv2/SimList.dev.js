var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What follows from the marks, a parent at a time: the button that counts them, and its list (Popover.tsx).
 *
 * There is a row for each parent whose rule counts something that is done, each chain from its lowest one up, so that it reads
 * down as it climbs (simulation.touched). A row has the parent's name, which goes there, whom it is under, what came of its
 * rule, and how many of its children are not loaded, since those take no mark. Where the chain stops it says what gets past it,
 * with the button that does that: on a narrow page the panel is under the capsule, and this is the one place that tells. Whoever
 * manages the competency has the window of its rule from here: the marks stay under it, and what is saved there is judged at
 * once.
 *
 * The button goes with the last mark, and the list with it.
 *
 * @module     local_dimensions/hubv2/SimList
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useRef, useState } from "react";
import { heldKey } from "./gestures";
import { useHeldFocus } from "./heldfocus";
import Popover from "./Popover";
import { signOf } from "./simmarks";
import SimSign from "./SimSign";
import { itsWords, plain } from "./simwords";
import { fill, fillCount } from "./strings";
const PAGE = 25;
const LIST_ROOM = 300;
const saysOf = /* @__PURE__ */ __name(({ labels, sim, nameOf, id }) => {
  const standing = sim.standingOf(id);
  const words = standing ? plain(itsWords(labels, standing, nameOf)) : "";
  return standing?.marked ? `${labels.hubv2_sim_card_marked}. ${words}` : words;
}, "saysOf");
const Row = /* @__PURE__ */ __name((props) => {
  const { labels, sim, id, nameOf, parentOf, unreadOf, mayset, onGo, onMark, onRule, nameRef } = props;
  const own = useId();
  const [parent, unread] = [parentOf(id), unreadOf(id)];
  const name = nameOf(id);
  return /* @__PURE__ */ jsxDEV("li", { "data-item": id, children: [
    /* @__PURE__ */ jsxDEV(SimSign, { sign: signOf(sim, id) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
      lineNumber: 95,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-simlist-text", children: [
      /* @__PURE__ */ jsxDEV(
        "button",
        {
          ref: nameRef,
          type: "button",
          id: `${own}-name`,
          className: "local-dimensions-hubv2-simlist-name",
          "aria-describedby": `${own}-says`,
          onClick: onGo,
          children: /* @__PURE__ */ jsxDEV("bdi", { children: name }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
            lineNumber: 99,
            columnNumber: 21
          })
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
          lineNumber: 97,
          columnNumber: 17
        }
      ),
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-simlist-under", children: /* @__PURE__ */ jsxDEV("bdi", { children: parent === null ? labels.hubv2_rootlevel : nameOf(parent) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
        lineNumber: 102,
        columnNumber: 21
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
        lineNumber: 101,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("p", { id: `${own}-says`, dir: "auto", children: saysOf(props) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
        lineNumber: 104,
        columnNumber: 17
      }),
      unread > 0 ? /* @__PURE__ */ jsxDEV("p", { children: fillCount(labels, "hubv2_sim_unread", unread) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
        lineNumber: 105,
        columnNumber: 31
      }) : null,
      sim.standingOf(id)?.stops ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("p", { children: labels.hubv2_sim_hint }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
          lineNumber: 108,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            id: `${own}-mark`,
            className: "btn btn-sm btn-outline-secondary",
            "data-action": "sim-mark",
            "aria-labelledby": `${own}-mark ${own}-name`,
            onClick: () => onMark(id),
            children: labels.hubv2_sim_markrated
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
            lineNumber: 109,
            columnNumber: 25
          }
        )
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
        lineNumber: 107,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
      lineNumber: 96,
      columnNumber: 13
    }),
    mayset(id) ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "local-dimensions-hubv2-iconbtn",
        "data-action": "sim-rule",
        title: fill(labels.hubv2_sim_setrule, name),
        "aria-label": fill(labels.hubv2_sim_setrule, name),
        onClick: onRule,
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-diagram-project", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
          lineNumber: 119,
          columnNumber: 21
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
        lineNumber: 117,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
    lineNumber: 94,
    columnNumber: 9
  });
}, "Row");
const List = /* @__PURE__ */ __name(({ labels, id, anchor, onClose, rtl, onGo, onRule, ...rest }) => {
  const [shown, setShown] = useState(PAGE);
  const list = useRef(null);
  const first = useRef(null);
  const { touched } = rest.sim;
  const at = useRef(null);
  const held = useHeldFocus(() => list.current?.querySelector(`[data-item="${at.current}"] button`) ?? first.current);
  const left = touched.length - shown;
  return /* @__PURE__ */ jsxDEV(
    Popover,
    {
      label: labels.hubv2_sim_list,
      region: "sim-list",
      id,
      anchor,
      width: 400,
      listroom: LIST_ROOM,
      initialFocus: first,
      rtl,
      onClose,
      tied: true,
      head: /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linelist-title", children: /* @__PURE__ */ jsxDEV("bdi", { children: labels.hubv2_sim_list }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
        lineNumber: 147,
        columnNumber: 72
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
        lineNumber: 147,
        columnNumber: 19
      }),
      children: /* @__PURE__ */ jsxDEV("div", { ...held, children: [
        /* @__PURE__ */ jsxDEV(
          "ul",
          {
            ref: list,
            className: "local-dimensions-hubv2-simlist list-unstyled mb-0",
            onKeyDown: heldKey,
            onFocus: (event) => {
              at.current = Number(event.target.closest("[data-item]")?.dataset.item);
            },
            children: touched.slice(0, shown).map((one, index) => /* @__PURE__ */ jsxDEV(
              Row,
              {
                ...rest,
                labels,
                id: one,
                nameRef: index === 0 ? first : void 0,
                onGo: () => {
                  onClose();
                  onGo(one);
                },
                onRule: () => {
                  anchor.focus();
                  onClose();
                  onRule(one);
                }
              },
              one,
              false,
              {
                fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
                lineNumber: 154,
                columnNumber: 25
              }
            ))
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
            lineNumber: 149,
            columnNumber: 17
          }
        ),
        left > 0 ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-useend", children: /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-sm btn-outline-secondary", "data-control": "more", onClick: () => {
          at.current = touched[shown];
          setShown(shown + PAGE);
        }, children: fill(labels.hubv2_loadmore, String(Math.min(PAGE, left))) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
          lineNumber: 169,
          columnNumber: 25
        }) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
          lineNumber: 168,
          columnNumber: 21
        }) : null,
        /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-simlist-foot", dir: "auto", children: labels.hubv2_sim_foot }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
          lineNumber: 178,
          columnNumber: 17
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
        lineNumber: 148,
        columnNumber: 13
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
      lineNumber: 145,
      columnNumber: 9
    }
  );
}, "List");
const SimList = /* @__PURE__ */ __name(({ labels, ...host }) => {
  const id = useId();
  const [anchor, setAnchor] = useState(null);
  const count = host.sim.touched.length;
  const open = anchor !== null;
  useEffect(() => {
    if (count === 0) {
      setAnchor(null);
    }
  }, [count]);
  return count === 0 ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "btn btn-outline-secondary local-dimensions-hubv2-capsule-follow",
        "data-action": "sim-list",
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        "aria-controls": open ? id : void 0,
        title: labels.hubv2_sim_list,
        onClick: (event) => setAnchor(open ? null : event.currentTarget),
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-list-ul local-dimensions-hubv2-capsule-followicon", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
            lineNumber: 206,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-capsule-followword", children: fill(labels.hubv2_sim_follows, String(count)) }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
            lineNumber: 207,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-capsule-followcount", "aria-hidden": "true", children: count }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
            lineNumber: 208,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-down", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
            lineNumber: 209,
            columnNumber: 17
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
        lineNumber: 203,
        columnNumber: 13
      }
    ),
    anchor ? /* @__PURE__ */ jsxDEV(List, { labels, ...host, id, anchor, onClose: () => setAnchor(null) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
      lineNumber: 211,
      columnNumber: 23
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/SimList.tsx",
    lineNumber: 202,
    columnNumber: 9
  });
}, "SimList");
var SimList_default = SimList;
export {
  PAGE,
  SimList_default as default
};
//# sourceMappingURL=SimList.dev.js.map
