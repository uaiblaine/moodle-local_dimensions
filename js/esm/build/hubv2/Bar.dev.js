var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The workspace's bar: where the hub is, which structure is shown, the search, the views and the tools, on one line.
 *
 * It measures itself and lets its words give way until it fits (usebarfit.ts). The last to go is the search's field, for which
 * a button stands that opens the same search in a popover. With no structure to show it has the context alone (EmptyHub.tsx).
 *
 * On a narrow workspace it is two lines, the structure on the first and the views, the search and the view options on the second
 * (BarMenu.tsx), which have the context and the tools. The parts keep their keys as the bar changes, so that what is typed in the
 * search is still there on a page made wide again.
 *
 * One of its layers is open at a time, told by whoever draws the bar: the tab is not drawn again over an open one.
 *
 * The page's own context line is covered while the bar is there. A bar that comes late, after that line was brought back for
 * want of one, covers it again.
 *
 * @module     local_dimensions/hubv2/Bar
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { load, notifyError } from "./amd";
import { BAR_TIP, SEARCH_STEP } from "./barfit";
import { ContextButton, ContextList } from "./ContextPicker";
import Popover from "./Popover";
import Search from "./Search";
import { TAB_REGION } from "./tabregion";
import { useBarFit } from "./usebarfit";
const SEARCH_WIDTH = 360;
const SEARCH_ROOM = 160;
const handOver = /* @__PURE__ */ __name((from, to) => {
  if (from !== null && from.contains(document.activeElement)) {
    to?.focus({ preventScroll: true });
  }
}, "handOver");
const Bar = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    context,
    rtl,
    stacked,
    weight = "",
    buttons,
    layer,
    onLayer,
    onContext,
    search,
    searchslot,
    noun,
    whole,
    structure,
    views,
    options,
    children
  } = props;
  const bar = useRef(null);
  const inline = useRef(null);
  const searchbutton = useRef(null);
  const field = useRef(null);
  const popfield = useRef(null);
  const [small, setSmall] = useState(false);
  const id = useId();
  const searchid = `${id}-search`;
  const finder = searchslot ?? (search && {
    label: labels.hubv2_search,
    /**
     * The search for a competency.
     *
     * @param {object} fieldRef Takes its field.
     * @param {Function} done Told of a choice.
     * @returns {ReactNode} The search.
     */
    draw: /* @__PURE__ */ __name((fieldRef, done) => /* @__PURE__ */ jsxDEV(Search, { labels, frameworkid: search.frameworkid, fieldRef, onChoose: (item) => {
      done();
      search.onChoose(item);
    } }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Bar.tsx",
      lineNumber: 136,
      columnNumber: 13
    }), "draw")
  });
  useBarFit(bar, {
    stacked,
    weight,
    /**
     * Take the step: the search is its field or its button, and what had the focus in the one gives it to the other.
     *
     * @param {number} step The step.
     * @returns {void}
     */
    onStep: /* @__PURE__ */ __name((step) => {
      const next = step >= SEARCH_STEP;
      if (next) {
        handOver(inline.current, searchbutton.current);
      } else {
        handOver(searchbutton.current, field.current);
        handOver(document.getElementById(searchid), field.current);
      }
      setSmall(next);
    }, "onStep")
  });
  const searching = layer === "search" && small && finder !== void 0;
  useEffect(() => {
    if (layer === "search" && !small) {
      onLayer(null);
    }
  }, [layer, small, onLayer]);
  useEffect(() => {
    const region = bar.current?.closest(TAB_REGION);
    if (region?.dataset.stalled) {
      delete region.dataset.stalled;
      load("local_dimensions/central/context").then((page) => page.follow()).catch(notifyError);
    }
  }, []);
  const parts = {
    views,
    field: finder ? /* @__PURE__ */ jsxDEV("div", { ref: inline, className: "local-dimensions-hubv2-bar-search", children: finder.draw(field, () => void 0) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Bar.tsx",
      lineNumber: 184,
      columnNumber: 13
    }) : null,
    find: finder ? /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: searchbutton,
        type: "button",
        className: `${BAR_TIP} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-find`,
        "data-dim-tip": finder.label,
        "aria-label": finder.label,
        "aria-haspopup": "dialog",
        "aria-expanded": searching,
        "aria-controls": searching ? searchid : void 0,
        onClick: () => onLayer(layer === "search" ? null : "search"),
        children: /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Bar.tsx",
          lineNumber: 198,
          columnNumber: 17
        })
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/Bar.tsx",
        lineNumber: 187,
        columnNumber: 13
      }
    ) : null
  };
  const contextfrom = buttons.context.current ?? buttons.view.current;
  const leaveContext = /* @__PURE__ */ __name(() => {
    contextfrom?.focus();
    onLayer(null);
  }, "leaveContext");
  const wholerow = whole && {
    ...whole,
    /**
     * Show everything.
     *
     * @returns {void}
     */
    onChoose: /* @__PURE__ */ __name(() => {
      leaveContext();
      whole.onChoose();
    }, "onChoose")
  };
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      ref: bar,
      "data-region": "hub-bar",
      className: stacked ? "local-dimensions-hubv2-bar local-dimensions-hubv2-bar-stacked" : "local-dimensions-hubv2-bar",
      children: [
        options ? null : /* @__PURE__ */ jsxDEV(
          ContextButton,
          {
            labels,
            context,
            open: layer === "context",
            listid: `${id}-context`,
            buttonRef: buttons.context,
            whole,
            onPress: () => onLayer(layer === "context" ? null : "context")
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Bar.tsx",
            lineNumber: 230,
            columnNumber: 17
          }
        ),
        structure,
        (options ? ["field", "views", "find"] : ["field", "find", "views"]).map((part) => /* @__PURE__ */ jsxDEV(Fragment, { children: parts[part] }, part, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/Bar.tsx",
          lineNumber: 236,
          columnNumber: 17
        })),
        options ?? children,
        searching && searchbutton.current ? /* @__PURE__ */ jsxDEV(
          Popover,
          {
            label: finder.label,
            region: "bar-search",
            id: searchid,
            anchor: searchbutton.current,
            width: SEARCH_WIDTH,
            listroom: SEARCH_ROOM,
            initialFocus: popfield,
            rtl,
            onClose: () => onLayer(null),
            head: null,
            children: finder.draw(popfield, () => onLayer(null))
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Bar.tsx",
            lineNumber: 240,
            columnNumber: 17
          }
        ) : null,
        layer === "context" && contextfrom ? /* @__PURE__ */ jsxDEV(
          ContextList,
          {
            labels,
            context,
            id: `${id}-context`,
            anchor: contextfrom,
            rtl,
            noun,
            whole: wholerow,
            onClose: () => onLayer(null),
            onChoose: (choice) => {
              leaveContext();
              onContext(choice);
            }
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/Bar.tsx",
            lineNumber: 247,
            columnNumber: 17
          }
        ) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/Bar.tsx",
      lineNumber: 227,
      columnNumber: 9
    }
  );
}, "Bar");
var Bar_default = Bar;
export {
  Bar_default as default
};
//# sourceMappingURL=Bar.dev.js.map
