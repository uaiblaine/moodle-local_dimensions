var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * Where the hub is, in the workspace's bar: a button that opens the list of the places it can go to, or plain text where the
 * hub was entered from a category and stays in it.
 *
 * The list has the site, the category shown and the categories a text finds, by the hub's own search
 * (local_dimensions_search_categories), which gives 25 of them and no total: when it gave that many, the list says that a text
 * finds others. A row says the category's own name first and its place under it, since a nested name cut at its end would keep
 * the parents and lose the category.
 *
 * Another workspace may ask more of it: a first row for everything at once, the count of templates in place of structures, rows
 * left out, and a name of its own. Without any of these it is the Competencies tab's.
 *
 * Down enters the list, Enter in the field takes its first row: one that answers the text typed, and not a text before it. Pressed
 * while the answer is on its way, it waits for it.
 *
 * @module     local_dimensions/hubv2/ContextPicker
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef, useState } from "react";
import { load, notifyError } from "./amd";
import { BAR_TIP } from "./barfit";
import { track } from "./pending";
import { enterGrid } from "./pickgrid";
import PickList from "./PickList";
import Popover from "./Popover";
import { CATEGORY_PAGE, searchCategories } from "./repository";
import { fill, fillCount } from "./strings";
const COUNTS = {
  frameworks: { words: "hubv2_fw_count", of: "frameworkcount" },
  templates: { words: "hubplans_count", of: "templatecount" }
};
const DEBOUNCE_MS = 300;
const LIST_WIDTH = 384;
const LIST_ROOM = 240;
const contextName = /* @__PURE__ */ __name((labels, context) => context.type === "system" ? labels.managecompetencies_context_system : context.name, "contextName");
const ContextButton = /* @__PURE__ */ __name(({ labels, context, open, listid, buttonRef, onPress, whole }) => {
  const all = whole?.current && !context.locked ? whole.label : null;
  const choosing = context.needscategory && all === null;
  const name = all ?? (choosing ? labels.hubv2_context_choose : contextName(labels, context));
  const placeicon = context.type === "system" ? "fa-globe" : "fa-folder";
  const icon = /* @__PURE__ */ jsxDEV(
    "i",
    {
      className: `fa ${all === null ? placeicon : "fa-layer-group"} local-dimensions-hubv2-bar-icon`,
      "aria-hidden": "true"
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
      lineNumber: 113,
      columnNumber: 18
    }
  );
  const word = /* @__PURE__ */ jsxDEV("span", { className: "local-dimensions-hubv2-bar-contextname", children: name }, void 0, false, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
    lineNumber: 115,
    columnNumber: 18
  });
  const tip = all ?? (context.path || name);
  if (context.locked) {
    return /* @__PURE__ */ jsxDEV(
      "span",
      {
        className: `${BAR_TIP} local-dimensions-hubv2-bar-context local-dimensions-hubv2-bar-fixed`,
        "data-dim-tip": tip,
        "data-said": tip === name ? "" : void 0,
        "data-region": "bar-context",
        children: [
          icon,
          word
        ]
      },
      void 0,
      true,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
        lineNumber: 119,
        columnNumber: 13
      }
    );
  }
  return /* @__PURE__ */ jsxDEV(
    "button",
    {
      ref: buttonRef,
      type: "button",
      className: `${BAR_TIP} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-context`,
      "data-region": "bar-context",
      "data-dim-tip": tip,
      "data-said": tip === name ? "" : void 0,
      "aria-label": choosing ? name : fill(labels.hubv2_context_button, name),
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      "aria-controls": open ? listid : void 0,
      onClick: onPress,
      children: [
        icon,
        word,
        /* @__PURE__ */ jsxDEV("i", { className: "fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron", "aria-hidden": "true" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
          lineNumber: 141,
          columnNumber: 13
        })
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
      lineNumber: 126,
      columnNumber: 9
    }
  );
}, "ContextButton");
const contextRows = /* @__PURE__ */ __name((labels, context, query, hits, { whole, noun = "frameworks", offers = /* @__PURE__ */ __name(() => true, "offers") } = {}) => {
  const site = labels.managecompetencies_context_system;
  const { words, of } = COUNTS[noun];
  const placed = !whole?.current;
  const rowOf = /* @__PURE__ */ __name((hit) => ({
    key: String(hit.id),
    name: hit.ownname,
    under: hit.name === hit.ownname ? [] : [hit.name],
    note: hit[of] < 0 ? "" : fillCount(labels, words, hit[of]),
    hidden: hit.hidden,
    current: placed && context.type === "coursecat" && context.id === hit.id,
    choice: { type: "coursecat", category: hit }
  }), "rowOf");
  const offered = hits.filter(offers);
  if (query === "" && context.id > 0) {
    const shown = offered.findIndex((hit) => hit.id === context.id);
    const own = shown < 0 ? {
      id: context.id,
      name: context.path,
      ownname: context.name,
      hidden: context.hidden,
      frameworkcount: -1,
      templatecount: -1
    } : offered.splice(shown, 1)[0];
    if (shown >= 0 || offers(own)) {
      offered.unshift(own);
    }
  }
  const rows = offered.map(rowOf);
  if (context.cansystem && site.toLowerCase().includes(query.toLowerCase())) {
    rows.unshift({
      key: "system",
      name: site,
      under: [],
      note: "",
      hidden: false,
      current: placed && context.type === "system",
      choice: { type: "system" }
    });
  }
  if (whole && whole.label.toLowerCase().includes(query.toLowerCase())) {
    rows.unshift({ key: "whole", name: whole.label, under: [], note: "", hidden: false, current: whole.current, choice: null });
  }
  return rows;
}, "contextRows");
const ContextList = /* @__PURE__ */ __name((props) => {
  const {
    labels,
    context,
    id,
    anchor,
    rtl,
    onClose,
    onChoose,
    whole,
    noun,
    offers,
    intro,
    title = labels.managecompetencies_context
  } = props;
  const [text, setText] = useState("");
  const [withhidden, setWithhidden] = useState(null);
  const [found, setFound] = useState(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const field = useRef(null);
  const list = useRef(null);
  const asked = useRef(0);
  const entered = useRef(null);
  const query = text.trim();
  const rows = contextRows(labels, context, found?.query ?? "", found?.items ?? [], { whole, noun, offers });
  const answered = found !== null && found.query === query && found.hidden === withhidden;
  useEffect(() => {
    load("local_dimensions/central/preferences").then((preferences) => setWithhidden(context.offershidden && preferences.getNav().showhiddencats === true)).catch(notifyError);
  }, [context.offershidden]);
  useEffect(() => {
    if (withhidden === null) {
      return void 0;
    }
    const ask = ++asked.current;
    const timer = window.setTimeout(() => {
      track("categories", searchCategories(query, withhidden)).then((items) => {
        if (ask === asked.current) {
          setFound({ query, hidden: withhidden, items });
          setFailed(false);
        }
        return null;
      }, () => {
        if (ask === asked.current) {
          entered.current = null;
          setFailed(true);
        }
        return null;
      }).catch(notifyError);
    }, query === "" ? 0 : DEBOUNCE_MS);
    return () => {
      asked.current++;
      window.clearTimeout(timer);
    };
  }, [query, withhidden, tries]);
  const choose = /* @__PURE__ */ __name((row) => {
    if (row.current) {
      anchor.focus();
      onClose();
    } else if (row.choice === null) {
      whole?.onChoose();
    } else {
      onChoose(row.choice);
    }
  }, "choose");
  useEffect(() => {
    if (answered && entered.current === query) {
      entered.current = null;
      if (rows.length > 0) {
        choose(rows[0]);
      }
    }
  }, [answered, query]);
  const onFieldKey = /* @__PURE__ */ __name((event) => {
    if (enterGrid(rows.length, event)) {
      event.preventDefault();
      list.current?.enter();
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (answered && rows.length > 0) {
        choose(rows[0]);
      } else if (!answered) {
        entered.current = query;
      }
    }
  }, "onFieldKey");
  const showHidden = /* @__PURE__ */ __name((on) => {
    setWithhidden(on);
    load("local_dimensions/central/context").then((page) => page.keepHiddenCategories(on)).catch(notifyError);
  }, "showHidden");
  const head = /* @__PURE__ */ jsxDEV("div", { className: "local-dimensions-hubv2-popsearch", children: [
    /* @__PURE__ */ jsxDEV("i", { className: "fa fa-magnifying-glass", "aria-hidden": "true" }, void 0, false, {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
      lineNumber: 332,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(
      "input",
      {
        ref: field,
        type: "search",
        autoComplete: "off",
        value: text,
        "aria-label": labels.hubv2_context_search,
        placeholder: labels.hubv2_context_search,
        onKeyDown: onFieldKey,
        onChange: (event) => {
          entered.current = null;
          setText(event.target.value);
        }
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
        lineNumber: 333,
        columnNumber: 13
      }
    )
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
    lineNumber: 331,
    columnNumber: 9
  });
  const foot = context.offershidden ? /* @__PURE__ */ jsxDEV("label", { className: "local-dimensions-hubv2-popitem", children: [
    /* @__PURE__ */ jsxDEV(
      "input",
      {
        type: "checkbox",
        className: "local-dimensions-hubv2-popbox",
        checked: withhidden === true,
        onChange: (event) => showHidden(event.target.checked)
      },
      void 0,
      false,
      {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
        lineNumber: 342,
        columnNumber: 13
      }
    ),
    labels.central_bar_showhiddencategories
  ] }, void 0, true, {
    fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
    lineNumber: 341,
    columnNumber: 9
  }) : null;
  return /* @__PURE__ */ jsxDEV(
    Popover,
    {
      label: title,
      region: "context-picker",
      id,
      anchor,
      width: LIST_WIDTH,
      listroom: LIST_ROOM,
      initialFocus: field,
      rtl,
      foot,
      onClose,
      head: intro ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
        intro,
        head
      ] }, void 0, true, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
        lineNumber: 351,
        columnNumber: 27
      }) : head,
      children: [
        /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", children: answered && query !== "" ? fillCount(labels, "hubv2_searchresults", rows.length) : "" }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
          lineNumber: 352,
          columnNumber: 13
        }),
        rows.length > 0 ? /* @__PURE__ */ jsxDEV(
          PickList,
          {
            labels,
            label: title,
            rows,
            busy: !answered && !failed,
            rtl,
            listRef: list,
            onChoose: choose,
            onLeave: () => field.current?.focus()
          },
          void 0,
          false,
          {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
            lineNumber: 356,
            columnNumber: 17
          }
        ) : null,
        failed ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-popline", role: "alert", children: [
          labels.hubv2_context_failed,
          /* @__PURE__ */ jsxDEV("button", { type: "button", className: "btn btn-link btn-sm", onClick: () => {
            field.current?.focus();
            setFailed(false);
            setTries((count) => count + 1);
          }, children: labels.hubv2_insights_retry }, void 0, false, {
            fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
            lineNumber: 362,
            columnNumber: 21
          })
        ] }, void 0, true, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
          lineNumber: 360,
          columnNumber: 17
        }) : null,
        !failed && answered && rows.length === 0 && found.items.length < CATEGORY_PAGE ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-popline", children: labels.hubv2_context_none }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
          lineNumber: 370,
          columnNumber: 17
        }) : null,
        answered && found.items.length >= CATEGORY_PAGE ? /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-popline", children: labels.hubv2_context_more }, void 0, false, {
          fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
          lineNumber: 373,
          columnNumber: 17
        }) : null
      ]
    },
    void 0,
    true,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/ContextPicker.tsx",
      lineNumber: 349,
      columnNumber: 9
    }
  );
}, "ContextList");
export {
  ContextButton,
  ContextList,
  contextName,
  contextRows
};
//# sourceMappingURL=ContextPicker.dev.js.map
