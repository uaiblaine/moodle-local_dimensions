var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What says that a press links two (uselinkmode.ts) and for what, what to press now, and the way out of it.
 *
 * It stands where the panes that are drawn leave it a place (linkview.ts): over the map, under the column headings; in a strip over
 * the tree and the map, where both have ends of a link and neither has room to lose; and at the workspace's foot, over the tree
 * alone or on a narrow page, where the bulk dock and the peek stand at other times. Where the sentence does not fit beside the
 * buttons it has a line of its own over them, but on a low map or in a low window, where it is cut and whole in its tooltip.
 *
 * The sentence tells the keys to who uses them, and the line that can be drawn to who has a map and a mouse. Under it, as tall
 * together as the button, stands what the person has to know of the lines meanwhile: that not every relation was read, that the
 * page has something new to show, that the map does not draw them all.
 *
 * Its buttons, each pressed once by a key that is held, in the order of the keys. What linking two does (LinkKinds.tsx), which on a
 * narrow page gives its place to what can be done with the one chosen. To relate: what reads the relations again; another for the
 * one that was chosen last, by its name; the pairs made in this visit, each with what undoes it (madepairs.ts); and the search,
 * which is there all through, for the first of a pair and for the second. To change the parent of the one chosen: the top level,
 * and "Move to", which has the search and every place. And the way out, which is never cut. On a narrow page all of it takes two
 * lines at the most: what is said or can be done, with the pairs and the search, over the kinds and the way out.
 *
 * It says nothing to a screen reader by itself: the workspace's live region says each sentence, once.
 *
 * @module     local_dimensions/hubv2/LinkCapsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useRef, useState } from "react";
import { heldKey } from "./gestures";
import { useHeldFocus } from "./heldfocus";
import LinkKinds from "./LinkKinds";
import { KIND_WORDS, linkSays } from "./linkmode";
import { PairList } from "./LineTools";
import { fill, fillCount } from "./strings";
import { useKeysLast } from "./uselastinput";
import { useRoom } from "./useroom";
const PLACES = {
  map: "local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--map",
  strip: "local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--strip",
  foot: "local-dimensions-hubv2-capsule local-dimensions-hubv2-capsule--foot"
};
const Made = /* @__PURE__ */ __name(({ labels, made, list }) => {
  const id = useId();
  const [anchor, setAnchor] = useState(null);
  const none = made.length === 0;
  const open = anchor !== null;
  useEffect(() => {
    if (none) {
      setAnchor(null);
    }
  }, [none]);
  if (none) {
    return null;
  }
  const words = fillCount(labels, "hubv2_link_made", made.length);
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "btn btn-outline-secondary local-dimensions-hubv2-capsule-made",
        "data-action": "link-made",
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        "aria-controls": open ? id : void 0,
        title: labels.hubv2_link_madetitle,
        onClick: (event) => setAnchor(open ? null : event.currentTarget),
        children: words
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
        lineNumber: 130,
        columnNumber: 13
      }
    ),
    anchor ? /* @__PURE__ */ jsxDEV(
      PairList,
      {
        ...list,
        labels,
        pairs: made.map(({ pair }) => pair),
        region: "made-list",
        id,
        anchor,
        tied: true,
        title: labels.hubv2_link_madetitle,
        onList: () => void 0,
        onClose: () => setAnchor(null),
        onGo: (competency) => {
          setAnchor(null);
          list.onGo(competency);
        }
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
        lineNumber: 137,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
    lineNumber: 129,
    columnNumber: 9
  });
}, "Made");
const Find = /* @__PURE__ */ __name(({ labels, search, onSearch }) => {
  const [button, setButton] = useState(null);
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: setButton,
        type: "button",
        className: "btn btn-outline-secondary local-dimensions-hubv2-capsule-find",
        "data-action": "link-search",
        "aria-haspopup": "dialog",
        "aria-expanded": search !== null,
        title: labels.hubv2_link_search,
        "aria-label": labels.hubv2_link_search,
        onClick: onSearch,
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 161,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_link_search }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 162,
            columnNumber: 17
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
        lineNumber: 158,
        columnNumber: 13
      }
    ),
    button && search ? search(button) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
    lineNumber: 157,
    columnNumber: 9
  });
}, "Find");
const Places = /* @__PURE__ */ __name(({ labels, child }) => /* @__PURE__ */ jsxDEV(Fragment, { children: [
  child.onRoot ? /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "btn btn-outline-secondary local-dimensions-hubv2-capsule-root",
      "data-action": "link-root",
      title: labels.hubv2_moveroot,
      "aria-label": labels.hubv2_moveroot,
      onClick: child.onRoot,
      children: labels.hubv2_moveroot_short
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
      lineNumber: 179,
      columnNumber: 13
    }
  ) : null,
  /* @__PURE__ */ jsxDEV(
    "button",
    {
      type: "button",
      className: "btn btn-outline-secondary local-dimensions-hubv2-capsule-find",
      "data-action": "link-places",
      "aria-haspopup": "dialog",
      title: labels.hubv2_cmd_moveto,
      "aria-label": labels.hubv2_cmd_moveto,
      onClick: child.onPlaces,
      children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-folder-tree", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
          lineNumber: 186,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_cmd_moveto }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
          lineNumber: 187,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
      lineNumber: 184,
      columnNumber: 9
    }
  )
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
  lineNumber: 177,
  columnNumber: 5
}), "Places");
const PlacesRoom = /* @__PURE__ */ __name(({ labels, place, kind, child }) => place !== "strip" || kind !== "parent" ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
  child?.onRoot ? null : /* @__PURE__ */ jsxDEV("span", { className: "btn btn-outline-secondary local-dimensions-hubv2-capsule-room", "aria-hidden": "true", children: labels.hubv2_moveroot_short }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
    lineNumber: 204,
    columnNumber: 13
  }),
  child ? null : /* @__PURE__ */ jsxDEV(
    "span",
    {
      className: "btn btn-outline-secondary local-dimensions-hubv2-capsule-room local-dimensions-hubv2-capsule-find",
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-folder-tree" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
          lineNumber: 211,
          columnNumber: 17
        }),
        /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_cmd_moveto }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
          lineNumber: 212,
          columnNumber: 17
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
      lineNumber: 209,
      columnNumber: 13
    }
  )
] }, void 0, true, {
  fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
  lineNumber: 202,
  columnNumber: 5
}), "PlacesRoom");
const LESSER = ["many", "board"];
const offersAgain = /* @__PURE__ */ __name(({ again, stacked, refused }) => again !== null && !(stacked && refused !== null), "offersAgain");
const classesOf = /* @__PURE__ */ __name((props, kinds) => {
  const { place, low, refused, note, stacked, kind, made } = props;
  const states = [
    [low, "local-dimensions-hubv2-capsule--low"],
    // What can be done with the last one says enough: there is nothing else to know.
    [
      offersAgain(props) && refused === null && (note === null || stacked && LESSER.includes(note)),
      "local-dimensions-hubv2-capsule--known"
    ],
    [kind === "relate" && made.length > 0, "local-dimensions-hubv2-capsule--hasmade"],
    [kinds, "local-dimensions-hubv2-capsule--kinds"]
  ];
  return [PLACES[place], ...states.filter(([on]) => on).map(([, name]) => name)].join(" ");
}, "classesOf");
const NEXT = ['[data-action="link-search"]', '[role="radio"][aria-checked="true"]', '[data-action="link-done"]'];
const LinkCapsule = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    rtl,
    place,
    kind,
    onKind,
    stacked,
    name,
    refused,
    note,
    input,
    draws,
    again,
    made,
    list,
    child,
    searching,
    search,
    onSearch,
    onAgain,
    onRetry,
    onNetwork = null,
    onDone,
    onRoom
  } = props;
  const box = useRef(null);
  const keys = useKeysLast(input);
  const next = /* @__PURE__ */ __name(() => NEXT.map((other) => box.current?.querySelector(other)).find((other) => other) ?? null, "next");
  const held = useHeldFocus(next);
  useRoom(box, onRoom);
  const pointed = draws ? "draw" : "press";
  const says = refused ?? linkSays(labels, kind, name, keys ? "keys" : pointed, searching);
  const notes = {
    unread: labels.hubv2_link_unread,
    waits: labels.hubv2_link_waits,
    reading: labels.hubv2_link_reading,
    many: labels.hubv2_link_many,
    board: labels.hubv2_board_lines
  };
  const kinds = !stacked || name === null;
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: box,
      role: "group",
      "aria-label": labels[KIND_WORDS[kind].name],
      "data-region": "link-capsule",
      className: classesOf(props, kinds),
      onKeyDown: heldKey,
      ...held,
      children: [
        kinds ? /* @__PURE__ */ jsxDEV(LinkKinds, { labels, rtl, kind, onKind }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
          lineNumber: 285,
          columnNumber: 22
        }) : null,
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-capsule-words", children: [
          /* @__PURE__ */ jsxDEV("p", { "data-region": "link-says", title: says, className: refused === null ? "local-dimensions-hubv2-capsule-says" : "local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-says--refused", children: [
            refused === null ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
              /* @__PURE__ */ jsxDEV("i", { className: "fa fa-circle-info", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
                lineNumber: 290,
                columnNumber: 50
              }),
              " "
            ] }, void 0, true, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
              lineNumber: 290,
              columnNumber: 48
            }),
            /* @__PURE__ */ jsxDEV("span", { children: says }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
              lineNumber: 291,
              columnNumber: 21
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 287,
            columnNumber: 17
          }),
          note === null ? null : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-capsule-note", "data-note": note, title: notes[note], children: notes[note] }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 294,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
          lineNumber: 286,
          columnNumber: 13
        }),
        again === null || !offersAgain(props) ? null : /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "btn btn-outline-secondary local-dimensions-hubv2-capsule-again",
            "data-action": "link-again",
            title: fill(labels.hubv2_link_again, again),
            onClick: onAgain,
            children: /* @__PURE__ */ jsxDEV("span", { children: fill(labels.hubv2_link_again, again) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
              lineNumber: 300,
              columnNumber: 21
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 298,
            columnNumber: 17
          }
        ),
        kind === "relate" ? /* @__PURE__ */ jsxDEV(Made, { labels, made, list }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
          lineNumber: 303,
          columnNumber: 34
        }) : null,
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-capsule-acts", children: [
          note === "unread" ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: onRetry, children: labels.hubv2_insights_retry }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 306,
            columnNumber: 21
          }) : null,
          onNetwork && LESSER.includes(note) ? /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "btn btn-outline-secondary local-dimensions-hubv2-capsule-find",
              "data-action": "link-network",
              title: labels.hubv2_network_see,
              "aria-label": labels.hubv2_network_see,
              onClick: onNetwork,
              children: [
                /* @__PURE__ */ jsxDEV("i", { className: "fa fa-circle-nodes", "aria-hidden": "true" }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
                  lineNumber: 314,
                  columnNumber: 25
                }),
                /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_network_see }, void 0, false, {
                  fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
                  lineNumber: 315,
                  columnNumber: 25
                })
              ]
            },
            void 0,
            true,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
              lineNumber: 311,
              columnNumber: 21
            }
          ) : null,
          kind === "relate" ? /* @__PURE__ */ jsxDEV(Find, { labels, search, onSearch }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 318,
            columnNumber: 38
          }) : null,
          /* @__PURE__ */ jsxDEV(PlacesRoom, { labels, place, kind, child }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 319,
            columnNumber: 17
          }),
          child ? /* @__PURE__ */ jsxDEV(Places, { labels, child }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 320,
            columnNumber: 26
          }) : null,
          /* @__PURE__ */ jsxDEV("button", { type: "button", "data-action": "link-done", className: "btn btn-outline-secondary", onClick: onDone, children: labels.hubv2_several_done }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 321,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
          lineNumber: 304,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
      lineNumber: 283,
      columnNumber: 9
    }
  );
}, "LinkCapsule");
var LinkCapsule_default = LinkCapsule;
export {
  LinkCapsule_default as default
};
//# sourceMappingURL=LinkCapsule.dev.js.map
