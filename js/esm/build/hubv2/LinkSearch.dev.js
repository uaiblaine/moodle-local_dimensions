var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * The search for one of two to relate, in a popover: the way to one in a closed branch, and the way of a key, a finger and the tree
 * alone.
 *
 * With nobody chosen a hit is the first, and the search stays for the second; with one chosen a hit relates, and the list stays, so
 * that several are related in a row. A hit related already says so. It hangs from its button, or from the end of a line that was
 * let go of on nothing, and keeps its place while what is chosen in it makes the capsule another width. Closing it, by Escape or by
 * a press elsewhere, is all it does by itself (uselinkmode.ts has the rest).
 *
 * @module     local_dimensions/hubv2/LinkSearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useRef } from "react";
import { isUndoKey } from "./LineTools";
import Popover from "./Popover";
import Search from "./Search";
import { fill } from "./strings";
const WIDTH = 320;
const ROOM = 240;
const LinkSearch = /* @__PURE__ */ __name((props) => {
  const { labels, rtl, frameworkid, anchor, chosen, name, related, text, onText, onHit, onClose } = props;
  const id = useId();
  const field = useRef(null);
  const title = name === null ? labels.hubv2_link_searchfirst : fill(labels.hubv2_link_searchname, name);
  const was = useRef(chosen);
  useEffect(() => {
    if (was.current === null && chosen !== null) {
      field.current?.focus();
      field.current?.select();
    }
    was.current = chosen;
  }, [chosen]);
  return /* @__PURE__ */ jsxDEV(
    Popover,
    {
      label: title,
      region: "link-search",
      id,
      anchor,
      width: WIDTH,
      listroom: ROOM,
      initialFocus: field,
      rtl,
      tied: true,
      passes: isUndoKey,
      onClose,
      head: /* @__PURE__ */ jsxDEV("p", { className: "local-dimensions-hubv2-linelist-title local-dimensions-hubv2-linksearch-title", title, children: title }, void 0, false, {
        fileName: "public/local/dimensions/js/esm/src/hubv2/LinkSearch.tsx",
        lineNumber: 84,
        columnNumber: 17
      }),
      children: /* @__PURE__ */ jsxDEV(
        Search,
        {
          labels,
          frameworkid,
          fieldRef: field,
          onChoose: onHit,
          stays: true,
          leaves: chosen,
          text,
          onText,
          note: (hit) => chosen !== null && related(hit) ? labels.hubv2_link_note : ""
        },
        void 0,
        false,
        {
          fileName: "public/local/dimensions/js/esm/src/hubv2/LinkSearch.tsx",
          lineNumber: 88,
          columnNumber: 13
        }
      )
    },
    void 0,
    false,
    {
      fileName: "public/local/dimensions/js/esm/src/hubv2/LinkSearch.tsx",
      lineNumber: 82,
      columnNumber: 9
    }
  );
}, "LinkSearch");
var LinkSearch_default = LinkSearch;
export {
  LinkSearch_default as default
};
//# sourceMappingURL=LinkSearch.dev.js.map
