var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Goes somewhere else from the workspace: to another structure, to another context, or to the same structure as the server now
 * has it. Each draws the tab again, once nothing is open that the drawing would throw away.
 *
 * What asked for it has the focus again afterwards: the button of the bar is noted right before the tab is drawn (barfocus.ts),
 * and the workspace that comes takes the note. When the drawing fails everything stays as it was, the page's script included
 * (amd/src/central/structure.js and context.js write a new place down only with the answer): what was noted for a workspace
 * that never came is let go of, the reason is said, and the button has the focus, unless the person has gone on.
 *
 * An answer to something asked before may lead elsewhere too: a structure that is gone, or was deleted, gives its place to
 * another. It leads nowhere once the person has asked for a place of their own (leaving()), which it would take them out of.
 *
 * @module     local_dimensions/hubv2/useplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useRef } from "react";
import { load, notifyError } from "./amd";
import { noteFocus, placeInBar, takeFocus } from "./barfocus";
import { focusIsFree, hold, take } from "./carry";
import { escapeHtml } from "./html";
import { isRefusal } from "./moves";
import { track } from "./pending";
import { fill } from "./strings";
const usePlaces = /* @__PURE__ */ __name((root, buttons, labels) => {
  const pane = useRef(null);
  useEffect(() => {
    pane.current = root.current?.closest("[data-tab-content]") ?? null;
  }, [root]);
  const wish = useRef(null);
  const ask = /* @__PURE__ */ __name(() => {
    const asked = Symbol("place");
    wish.current = asked;
    return () => {
      if (wish.current === asked) {
        wish.current = null;
      }
    };
  }, "ask");
  const stay = /* @__PURE__ */ __name((from) => {
    takeFocus();
    take(0);
    if (from !== null && focusIsFree(document.activeElement, root.current)) {
      buttons[from].current?.focus();
    }
  }, "stay");
  const redraw = /* @__PURE__ */ __name(async (prepare, draw, refused, over) => {
    const page = await load("local_dimensions/central/structure").catch((error) => {
      over?.();
      throw error;
    });
    page.whenNothingIsOpen(() => {
      const from = prepare();
      if (from !== null) {
        noteFocus(from);
      }
      track("place", draw()).then(() => over?.(), (error) => {
        over?.();
        stay(from);
        return refused(error);
      }).catch(notifyError);
    });
  }, "redraw");
  const show = /* @__PURE__ */ __name((frameworkid, options = {}) => {
    const tab = pane.current;
    if (!tab) {
      return;
    }
    const over = options.led ? null : ask();
    track("place", redraw(() => {
      if (options.keep) {
        hold(options.keep());
      }
      return options.from ?? placeInBar(buttons);
    }, async () => (await load("local_dimensions/central/structure")).showFramework(tab, frameworkid), notifyError, over)).catch(notifyError);
  }, "show");
  const goTo = /* @__PURE__ */ __name((choice) => {
    const category = choice.type === "coursecat" ? choice.category : null;
    const over = ask();
    track("place", redraw(
      () => "context",
      async () => (await load("local_dimensions/central/context")).showContext(choice.type, category),
      async (error) => category !== null && isRefusal(error) ? (await load("local_dimensions/central/toast")).add(
        escapeHtml(fill(labels.hubv2_context_refused, category.ownname)),
        { type: "warning" }
      ) : notifyError(error),
      over
    )).catch(notifyError);
  }, "goTo");
  return {
    show,
    goTo,
    /**
     * Leave for the classic list.
     *
     * @param {Function} draw Draws it.
     * @returns {Promise} Resolves once it is drawn.
     */
    toList: /* @__PURE__ */ __name((draw) => {
      const over = ask();
      return draw().finally(over);
    }, "toList"),
    /**
     * Whether the person has gone elsewhere: the workspace is gone, or another place was asked for.
     *
     * @returns {boolean} Whether they have.
     */
    leaving: /* @__PURE__ */ __name(() => wish.current !== null || !root.current?.isConnected, "leaving")
  };
}, "usePlaces");
export {
  usePlaces
};
//# sourceMappingURL=useplace.dev.js.map
