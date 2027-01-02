var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * A template that was just made, by the form or as a copy: it is the open one, in sight and with the focus, for whoever still
 * waits for it where they asked. Somebody who chose something else meanwhile is told, with a way to it, and loses nothing.
 *
 * @module     local_dimensions/plans/arrival
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { notifyError } from "../hubv2/amd";
const showIt = /* @__PURE__ */ __name(async ({ plans, list }, id) => {
  plans.select(id);
  const token = plans.token();
  await plans.arrive(id, token, plans.now().list.rows.some((row) => row.id === id));
  await plans.listed();
  if (plans.now().serial === token) {
    list.bring(id, plans.askedAt(token));
  }
}, "showIt");
const takeMade = /* @__PURE__ */ __name(async (host, { id, token, filtered, words }) => {
  const { labels, plans, notice, list } = host;
  const had = plans.askedAt(token);
  const { chosen, outcome } = await plans.arrive(id, token, filtered);
  const waits = /* @__PURE__ */ __name(() => chosen && plans.now().serial === token, "waits");
  const go = /* @__PURE__ */ __name(() => {
    showIt(host, id).catch(notifyError);
  }, "go");
  const back = /* @__PURE__ */ __name(() => list.focus(id), "back");
  if (outcome.kind === "read") {
    notice.tell({
      text: words(outcome.detail.template.shortname),
      back,
      ...waits() ? {} : { way: { word: labels.hubplans_showit, go } }
    });
  }
  await plans.listed();
  if (outcome.kind !== "gone" && waits()) {
    list.bring(id, had);
  }
}, "takeMade");
export {
  takeMade
};
//# sourceMappingURL=arrival.dev.js.map
