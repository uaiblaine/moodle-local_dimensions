var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * Where a new template, or an import, is to live, which core never changes later: asked where the list has every context, and
 * answered by the list itself where it has one.
 *
 * The list of the places hangs from the button that was pressed, offers only those whose templates the viewer manages, and has none
 * chosen. With a single one there is nothing to ask, and with none that is said.
 *
 * @module     local_dimensions/plans/PlaceQuestion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useId, useRef, useState } from "react";
import { notifyError } from "../hubv2/amd";
import { ContextList } from "../hubv2/ContextPicker";
import { stayedPut } from "../hubv2/focusreturn";
import { track } from "../hubv2/pending";
import { CATEGORY_PAGE, searchCategories } from "./repository";
import { placeOf } from "./store";
const isOffered = /* @__PURE__ */ __name(({ managestemplates, contextid }) => managestemplates === true && contextid !== void 0, "isOffered");
const choices = /* @__PURE__ */ __name(async ({ sitecontextid, offershidden }) => {
  if (sitecontextid !== null) {
    return "ask";
  }
  const hits = await track("categories", searchCategories("", offershidden)).catch(() => null);
  const offered = (hits ?? []).filter(isOffered);
  if (hits === null || hits.length >= CATEGORY_PAGE || offered.length > 1) {
    return "ask";
  }
  return offered[0]?.contextid ?? "none";
}, "choices");
const usePlaceQuestion = /* @__PURE__ */ __name((host) => {
  const { labels, sitecontextid, offershidden, rtl } = host;
  const [asked, setAsked] = useState(null);
  const id = useId();
  const latest = useRef({ host, asked });
  latest.current = { host, asked };
  const looking = useRef(false);
  const close = useCallback(() => setAsked(null), []);
  const ask = useCallback((what, button) => {
    const { host: now, asked: before } = latest.current;
    if (looking.current) {
      return;
    }
    if (before !== null) {
      setAsked(null);
      return;
    }
    button.focus();
    if (now.scope.kind !== "whole") {
      now.onPlace(what, placeOf(now.scope));
      return;
    }
    looking.current = true;
    choices(now).then((only) => {
      looking.current = false;
      if (!button.isConnected || !stayedPut(button, document.activeElement)) {
        return null;
      }
      const { onAsk, onPlace, onNowhere } = latest.current.host;
      if (only === "ask") {
        onAsk();
        setAsked({ what, button });
      } else if (only === "none") {
        onNowhere();
      } else {
        onPlace(what, only);
      }
      return null;
    }).catch(notifyError);
  }, []);
  const choose = /* @__PURE__ */ __name((choice) => {
    const contextid = choice.type === "system" ? sitecontextid : choice.category.contextid;
    setAsked(null);
    asked?.button.focus();
    if (asked && contextid !== null && contextid !== void 0) {
      host.onPlace(asked.what, contextid);
    }
  }, "choose");
  const nowhere = {
    type: "coursecat",
    id: 0,
    name: "",
    path: "",
    hidden: false,
    locked: false,
    needscategory: true,
    cansystem: sitecontextid !== null,
    offershidden
  };
  const layer = asked ? /* @__PURE__ */ jsxDEV(
    ContextList,
    {
      labels,
      context: nowhere,
      id,
      anchor: asked.button,
      rtl,
      noun: "templates",
      offers: isOffered,
      title: `${labels.hubplans_new_where} ${labels.hubplans_new_where_note}`,
      intro: /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-plans-where", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-plans-wheretitle", children: labels.hubplans_new_where }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/PlaceQuestion.tsx",
          lineNumber: 174,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-plans-wherenote", children: labels.hubplans_new_where_note }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/plans/PlaceQuestion.tsx",
          lineNumber: 175,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/plans/PlaceQuestion.tsx",
        lineNumber: 173,
        columnNumber: 17
      }),
      onClose: close,
      onChoose: choose
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/plans/PlaceQuestion.tsx",
      lineNumber: 170,
      columnNumber: 9
    }
  ) : null;
  return { ask, open: asked !== null, close, layer };
}, "usePlaceQuestion");
export {
  usePlaceQuestion
};
//# sourceMappingURL=PlaceQuestion.dev.js.map
