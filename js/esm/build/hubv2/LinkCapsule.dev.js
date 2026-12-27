var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * What says that a press links two (uselinkmode.ts), what to press now, and the way out of it.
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
 * Its buttons, each pressed once by a key that is held, in the order of the keys: what reads the relations again; another for the
 * one that was chosen last, by its name; the pairs made in this visit, each with what undoes it (madepairs.ts); the search, which
 * is there all through, for the first of a pair and for the second; and the way out, which is never cut.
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
import { linkSays } from "./linkmode";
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
        className: "btn btn-outline-secondary",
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
        lineNumber: 115,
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
        lineNumber: 121,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
    lineNumber: 114,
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
            lineNumber: 145,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("span", { children: labels.hubv2_link_search }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 146,
            columnNumber: 17
          })
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
        lineNumber: 142,
        columnNumber: 13
      }
    ),
    button && search ? search(button) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
    lineNumber: 141,
    columnNumber: 9
  });
}, "Find");
const LinkCapsule = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    place,
    name,
    refused,
    note,
    low,
    input,
    draws,
    again,
    made,
    list,
    searching,
    search,
    onSearch,
    onAgain,
    onRetry,
    onDone,
    onRoom
  } = props;
  const box = useRef(null);
  const keys = useKeysLast(input);
  const find = /* @__PURE__ */ __name(() => box.current?.querySelector('[data-action="link-search"]') ?? null, "find");
  const held = useHeldFocus(find);
  useRoom(box, onRoom);
  const pointed = draws ? "draw" : "press";
  const says = refused ?? linkSays(labels, name, keys ? "keys" : pointed, searching);
  const notes = {
    unread: labels.hubv2_link_unread,
    waits: labels.hubv2_link_waits,
    reading: labels.hubv2_link_reading,
    many: labels.hubv2_link_many
  };
  const classes = [
    PLACES[place],
    ...low ? ["local-dimensions-hubv2-capsule--low"] : [],
    // What can be done with the last one says enough: there is nothing else to know.
    ...again === null || refused !== null || note !== null ? [] : ["local-dimensions-hubv2-capsule--known"]
  ];
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: box,
      role: "group",
      "aria-label": labels.hubv2_relate,
      "data-region": "link-capsule",
      className: classes.join(" "),
      onKeyDown: heldKey,
      ...held,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-capsule-words", children: [
          /* @__PURE__ */ jsxDEV("p", { "data-region": "link-says", title: says, className: refused === null ? "local-dimensions-hubv2-capsule-says" : "local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-says--refused", children: [
            refused === null ? null : /* @__PURE__ */ jsxDEV(Fragment, { children: [
              /* @__PURE__ */ jsxDEV("i", { className: "fa fa-circle-info", "aria-hidden": "true" }, void 0, false, {
                fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
                lineNumber: 190,
                columnNumber: 50
              }),
              " "
            ] }, void 0, true, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
              lineNumber: 190,
              columnNumber: 48
            }),
            /* @__PURE__ */ jsxDEV("span", { children: says }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
              lineNumber: 191,
              columnNumber: 21
            })
          ] }, void 0, true, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 187,
            columnNumber: 17
          }),
          note === null ? null : /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-capsule-note", "data-note": note, title: notes[note], children: notes[note] }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 194,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
          lineNumber: 186,
          columnNumber: 13
        }),
        again === null ? null : /* @__PURE__ */ jsxDEV(
          "button",
          {
            type: "button",
            className: "btn btn-outline-secondary local-dimensions-hubv2-capsule-again",
            "data-action": "link-again",
            title: fill(labels.hubv2_link_again, again),
            onClick: onAgain,
            children: /* @__PURE__ */ jsxDEV("span", { children: fill(labels.hubv2_link_again, again) }, void 0, false, {
              fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
              lineNumber: 200,
              columnNumber: 21
            })
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 198,
            columnNumber: 17
          }
        ),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-capsule-acts", children: [
          note === "unread" ? /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: onRetry, children: labels.hubv2_insights_retry }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 205,
            columnNumber: 21
          }) : null,
          /* @__PURE__ */ jsxDEV(Made, { labels, made, list }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 209,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV(Find, { labels, search, onSearch }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 210,
            columnNumber: 17
          }),
          /* @__PURE__ */ jsxDEV("button", { type: "button", "data-action": "link-done", className: "btn btn-outline-secondary", onClick: onDone, children: labels.hubv2_several_done }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
            lineNumber: 211,
            columnNumber: 17
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkCapsule.tsx",
          lineNumber: 203,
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
  );
}, "LinkCapsule");
var LinkCapsule_default = LinkCapsule;
export {
  LinkCapsule_default as default
};
//# sourceMappingURL=LinkCapsule.dev.js.map
