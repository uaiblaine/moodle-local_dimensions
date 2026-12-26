var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * An old address of the hub's Structures tab, which was a list of the structures, opens with the workspace's own list of them.
 *
 * The page notes it on the tab's pane (central.php), which outlives what is drawn in it: core draws the tab a second time as
 * the page loads, and the list is open in that one too. Once the list was closed, or where there is no list to open, the note
 * goes, from the pane and from the address, so that nothing drawn or loaded later opens it again.
 *
 * @module     local_dimensions/hubv2/openlist
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { forgetStructuresTab } from "./deeplink";
const NOTED = '.tab-pane.active[data-openlist="1"]';
const forget = /* @__PURE__ */ __name((root) => {
  const pane = root?.closest(NOTED);
  if (pane) {
    delete pane.dataset.openlist;
    forgetStructuresTab();
  }
}, "forget");
const useAskedList = /* @__PURE__ */ __name((root, isopen, open) => {
  const latest = useRef(open);
  latest.current = open;
  const was = useRef(false);
  useEffect(() => {
    if (root.current?.closest(NOTED)) {
      latest.current();
    }
  }, [root]);
  useEffect(() => {
    if (was.current && !isopen) {
      forget(root.current);
    }
    was.current = isopen;
  }, [root, isopen]);
}, "useAskedList");
const useNoList = /* @__PURE__ */ __name((root) => {
  useEffect(() => forget(root.current), [root]);
}, "useNoList");
export {
  useAskedList,
  useNoList
};
//# sourceMappingURL=openlist.dev.js.map
