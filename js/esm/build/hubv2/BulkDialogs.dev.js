var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * The bulk dock's "Delete…" ("Move under…" is MoveDialog.tsx with several subjects, "Set appearance…" AppearanceWindow.tsx).
 *
 * The workspace's Dialog (labelled by its title, modal, Tab kept inside, Escape and the veil close it), its title naming the
 * action and the count and taking the focus, its body naming the competencies acted on, its foot Cancel and the commit, which is
 * the confirmation, names the count and acts once; the focus goes back to the dock's button on close (the Design System's data
 * report, "Bulk dock", D135).
 *
 * The workspace asks core's refusal reasons first (local_dimensions_competency_delete_check, one per topmost competency); the
 * dialogue then says how many core will delete, what goes with them, which it will refuse and why, and how many are gone or
 * elsewhere already. Its commit deletes only those the check allowed.
 *
 * @module     local_dimensions/hubv2/BulkDialogs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId, useRef, useState } from "react";
import Dialog from "./Dialog";
import PickedNames from "./PickedNames";
import { fillCount } from "./strings";
const Frame = /* @__PURE__ */ __name((props) => {
  const { title, onClose, onLostFocus, body, loss, foot, labels } = props;
  const heading = useRef(null);
  const id = useId();
  return /* @__PURE__ */ jsxDEV(
    Dialog,
    {
      labelledby: `${id}-title`,
      className: "local-dimensions-hubv2-dialog local-dimensions-hubv2-bulkdialog",
      initialFocus: heading,
      returnTo: "opener",
      onClose,
      onLostFocus,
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
              children: title
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
              lineNumber: 57,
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
                fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
                lineNumber: 61,
                columnNumber: 21
              })
            },
            void 0,
            false,
            {
              fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
              lineNumber: 59,
              columnNumber: 17
            }
          )
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
          lineNumber: 56,
          columnNumber: 13
        }),
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-body", children: body }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
          lineNumber: 64,
          columnNumber: 13
        }),
        loss,
        /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-dialog-foot", children: foot }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
          lineNumber: 66,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
      lineNumber: 54,
      columnNumber: 9
    }
  );
}, "Frame");
const LINE = "local-dimensions-hubv2-bulkline";
const DeleteDialog = /* @__PURE__ */ __name((props) => {
  const { labels, names, along, gone, away, summary, onCommit, onClose, onLostFocus } = props;
  const [busy, setBusy] = useState(false);
  const allowed = summary ? summary.allowed.length : 0;
  let verdict = /* @__PURE__ */ jsxDEV("p", { className: "mb-0", role: "status", children: labels.hubv2_bulk_delete_checking }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
    lineNumber: 100,
    columnNumber: 30
  });
  if (summary) {
    verdict = /* @__PURE__ */ jsxDEV(Fragment, { children: [
      allowed === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.hubv2_bulk_delete_none }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
        lineNumber: 104,
        columnNumber: 34
      }) : null,
      summary.refused.length > 0 ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-dialog-label", children: fillCount(labels, "hubv2_bulk_delete_refused", summary.refused.length) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
          lineNumber: 107,
          columnNumber: 25
        }),
        /* @__PURE__ */ jsxDEV("ul", { className: "local-dimensions-hubv2-bulkrefused", children: summary.refused.map((item) => /* @__PURE__ */ jsxDEV("li", { children: [
          /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-bulkrefused-name", children: item.name }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
            lineNumber: 113,
            columnNumber: 37
          }),
          item.reasons.length > 0 ? `: ${item.reasons.join(" ")}` : ""
        ] }, item.id, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
          lineNumber: 112,
          columnNumber: 33
        })) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
          lineNumber: 110,
          columnNumber: 25
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
        lineNumber: 106,
        columnNumber: 21
      }) : null
    ] }, void 0, true, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
      lineNumber: 103,
      columnNumber: 13
    });
  }
  const loss = summary && allowed > 0 ? /* @__PURE__ */ jsxDEV("div", { className: "alert alert-danger local-dimensions-hubv2-dialog-loss", children: [
    /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: fillCount(labels, "hubv2_bulk_delete_can", allowed) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
      lineNumber: 125,
      columnNumber: 13
    }),
    summary.descendants > 0 ? /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: fillCount(labels, "hubv2_bulk_delete_with", summary.descendants) }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
      lineNumber: 127,
      columnNumber: 19
    }) : null,
    summary.parentrule ? /* @__PURE__ */ jsxDEV("p", { className: "mb-0", children: labels.hubv2_delete_parentrule }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
      lineNumber: 128,
      columnNumber: 35
    }) : null
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
    lineNumber: 124,
    columnNumber: 9
  }) : null;
  const foot = /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-outline-secondary", onClick: onClose, children: labels["core:cancel"] }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
      lineNumber: 133,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: "btn btn-danger",
        disabled: allowed === 0 || busy,
        onClick: () => {
          if (!busy) {
            setBusy(true);
            onCommit();
          }
        },
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: "fa fa-trash me-2", "aria-hidden": "true" }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
            lineNumber: 141,
            columnNumber: 17
          }),
          fillCount(labels, "hubv2_bulk_delete_commit", allowed)
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
        lineNumber: 134,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
    lineNumber: 132,
    columnNumber: 9
  });
  return /* @__PURE__ */ jsxDEV(
    Frame,
    {
      labels,
      title: fillCount(labels, "hubv2_bulk_delete_title", names.length),
      onClose,
      onLostFocus,
      loss,
      foot,
      body: /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV(PickedNames, { labels, rows: names }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
          lineNumber: 149,
          columnNumber: 17
        }),
        along > 0 ? /* @__PURE__ */ jsxDEV("p", { className: LINE, children: fillCount(labels, "hubv2_bulk_move_along", along) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
          lineNumber: 150,
          columnNumber: 30
        }) : null,
        gone > 0 ? /* @__PURE__ */ jsxDEV("p", { className: LINE, role: "status", children: fillCount(labels, "hubv2_bulk_gone", gone) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
          lineNumber: 151,
          columnNumber: 29
        }) : null,
        away > 0 ? /* @__PURE__ */ jsxDEV("p", { className: LINE, role: "status", children: fillCount(labels, "hubv2_bulk_away", away) }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
          lineNumber: 152,
          columnNumber: 29
        }) : null,
        verdict
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
        lineNumber: 148,
        columnNumber: 13
      })
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/BulkDialogs.tsx",
      lineNumber: 146,
      columnNumber: 12
    }
  );
}, "DeleteDialog");
export {
  DeleteDialog
};
//# sourceMappingURL=BulkDialogs.dev.js.map
