var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The hub where there is no structure to show: the bar with the context alone, and under it why, with the ways on.
 *
 * Either a category is still to be chosen, or the context has no structure the viewer is shown. A person who manages there makes
 * or imports the first one here. Both offer "Refresh", for whoever waits for a colleague's, and the way to the hub's other view,
 * which is the page's own link: that one carries the session key, and stays the page's.
 *
 * The tab asks this one too before it draws itself again (useredraw.ts): an open list would go with the drawing.
 *
 * @module     local_dimensions/hubv2/EmptyHub
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef, useState } from "react";
import Bar from "./Bar";
import { useBarFocus } from "./barfocus";
import FormWindow from "./FormWindow";
import { followModeLink } from "./modelink";
import { usePlaces } from "./useplace";
import { useExpandedVisit } from "./useexpanded";
import { useRedraw } from "./useredraw";
import { useStructures } from "./usestructures";
const EmptyHub = /* @__PURE__ */ __name(({ labels, context, classic, structures, rtl }) => {
  const root = useRef(null);
  const title = useRef(null);
  const contextbutton = useRef(null);
  const none = useRef(null);
  const [layer, setLayer] = useState(null);
  const buttons = { context: contextbutton, structure: none, menu: none, commands: none };
  const places = usePlaces(root, buttons, labels);
  const { show, goTo } = places;
  const [form, setForm] = useState(null);
  const formRef = useRef(null);
  useRedraw({
    /**
     * Whether a list or the form is open.
     *
     * @returns {boolean} Whether one is.
     */
    busy: /* @__PURE__ */ __name(() => layer !== null || formRef.current !== null, "busy")
  }, [layer, form]);
  useBarFocus(root, () => contextbutton.current ?? title.current);
  useExpandedVisit(root);
  const showForm = /* @__PURE__ */ __name((next) => {
    formRef.current = next;
    setForm(next);
  }, "showForm");
  const run = useStructures({
    labels,
    structures,
    places,
    openForm: showForm,
    /**
     * Whether the form is open as of this moment.
     *
     * @returns {boolean} Whether it is.
     */
    formOpen: /* @__PURE__ */ __name(() => formRef.current !== null, "formOpen")
  });
  const waiting = context.needscategory;
  return /* @__PURE__ */ jsxDEV("div", { ref: root, className: "local-dimensions-hubv2-layout local-dimensions-hubv2-emptyhub", children: [
    /* @__PURE__ */ jsxDEV(
      Bar,
      {
        labels,
        context,
        rtl,
        stacked: false,
        buttons,
        layer,
        onLayer: setLayer,
        onContext: goTo
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
        lineNumber: 99,
        columnNumber: 13
      }
    ),
    /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-oempty", "data-region": "hub-empty", children: [
      /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-oempty-icon", "aria-hidden": "true", children: /* @__PURE__ */ jsxDEV("i", { className: `fa ${waiting ? "fa-folder" : "fa-sitemap"}` }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
        lineNumber: 103,
        columnNumber: 21
      }) }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
        lineNumber: 102,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("p", { ref: title, tabIndex: -1, className: "local-dimensions-hubv2-oempty-title", children: waiting ? labels.managecompetencies_category_placeholder : labels.noframeworks }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
        lineNumber: 105,
        columnNumber: 17
      }),
      waiting ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-oempty-text", children: labels.managecompetencies_selectcategory_help }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
          lineNumber: 110,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-primary", onClick: () => setLayer("context"), children: labels.hubv2_context_choose }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
          lineNumber: 111,
          columnNumber: 25
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
        lineNumber: 109,
        columnNumber: 21
      }) : null,
      !waiting && structures.cancreate ? /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-emptyways", children: [
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-primary", onClick: () => run("fwnew", null, null), children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-plus me-1", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
            lineNumber: 119,
            columnNumber: 29
          }),
          labels.central_frameworks_new
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
          lineNumber: 118,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: () => run("fwimport", null, null), children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-upload me-1", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
            lineNumber: 122,
            columnNumber: 29
          }),
          labels.hubv2_structures_import
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
          lineNumber: 121,
          columnNumber: 25
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
        lineNumber: 117,
        columnNumber: 21
      }) : null,
      !waiting && structures.canscalespage ? /* @__PURE__ */ jsxDEV("a", { href: structures.scalesurl, children: labels.hubv2_structures_scales }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
        lineNumber: 127,
        columnNumber: 21
      }) : null,
      /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-emptyways", children: [
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-quiet", onClick: () => show(0, { from: "context" }), children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-rotate", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
            lineNumber: 131,
            columnNumber: 25
          }),
          labels["core:refresh"]
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
          lineNumber: 130,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("button", { type: "button", className: "local-dimensions-hubv2-quiet", onClick: followModeLink, children: [
          /* @__PURE__ */ jsxDEV("i", { className: `fa ${classic ? "fa-diagram-project" : "fa-table-list"}`, "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
            lineNumber: 134,
            columnNumber: 25
          }),
          classic ? labels.central_view_workspace : labels.central_view_classic
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
          lineNumber: 133,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
        lineNumber: 129,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
      lineNumber: 101,
      columnNumber: 13
    }),
    form ? /* @__PURE__ */ jsxDEV(
      FormWindow,
      {
        labels,
        title: form.title,
        formclass: form.formclass,
        args: form.args,
        links: form.links,
        onSaved: (answer) => {
          if (formRef.current === form) {
            showForm(null);
          }
          form.saved(answer);
        },
        onClose: () => showForm(null),
        onLostFocus: () => (contextbutton.current ?? title.current)?.focus()
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
        lineNumber: 140,
        columnNumber: 17
      }
    ) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/EmptyHub.tsx",
    lineNumber: 98,
    columnNumber: 9
  });
}, "EmptyHub");
var EmptyHub_default = EmptyHub;
export {
  EmptyHub_default as default
};
//# sourceMappingURL=EmptyHub.dev.js.map
