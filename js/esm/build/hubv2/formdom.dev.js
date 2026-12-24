var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the window around one of core's forms reads from the form's own markup, and the one thing it writes back: the
 * line ends of what is sent.
 *
 * Whether somebody changed something is core_form/changechecker's answer for this form alone (its own question,
 * isAnyWatchedFormDirty(), is about every form of the page), with the two things it cannot see: an editor whose text
 * was saved to its field as it lost the focus, and a hidden field a script filled for the person, as "Configure scale"
 * does.
 *
 * @module     local_dimensions/hubv2/formdom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const CONTROL = 'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex="0"]';
const DISPLAY_FIELDS = /^mform_/;
const editorsIn = /* @__PURE__ */ __name((form) => {
  const tiny = window.tinyMCE;
  return (tiny?.get?.() ?? []).filter((editor) => form.contains(editor.getElement()));
}, "editorsIn");
const hiddenValues = /* @__PURE__ */ __name((form) => JSON.stringify([...form.querySelectorAll('input[type="hidden"]')].filter((field) => !DISPLAY_FIELDS.test(field.name)).map((field) => [field.name, field.value])), "hiddenValues");
const typing = /* @__PURE__ */ __name((form) => {
  const active = document.activeElement;
  if (!(active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement)) {
    return false;
  }
  const before = active.dataset.initialValue;
  return form.contains(active) && before !== void 0 && before !== active.value;
}, "typing");
const isChanged = /* @__PURE__ */ __name((form, hidden, editors) => form.dataset.formDirty === "true" || typing(form) || hidden !== null && hidden !== hiddenValues(form) || editors.some((editor) => editor.isDirty() || editor.undoManager?.hasUndo() === true), "isChanged");
const isDrawn = /* @__PURE__ */ __name((element) => element.getClientRects().length > 0, "isDrawn");
const firstRefused = /* @__PURE__ */ __name((form, drawn = isDrawn) => {
  const field = form.querySelector(".fitem.has-danger");
  if (!field) {
    return null;
  }
  const control = [...field.querySelectorAll(CONTROL)].find((element) => !element.closest(".form-label-addon") && drawn(element));
  if (control) {
    return control;
  }
  const words = field.querySelector(".form-control-feedback");
  words?.setAttribute("tabindex", "-1");
  return words;
}, "firstRefused");
const keepInView = /* @__PURE__ */ __name((form, field) => {
  if (typeof ResizeObserver === "undefined") {
    return () => void 0;
  }
  const observer = new ResizeObserver(() => {
    const target = document.getElementById(`${field.id}_ifr`) ?? field;
    if (document.activeElement === document.body) {
      target.focus({ preventScroll: true });
    }
    target.scrollIntoView({ block: "nearest" });
  });
  const letgo = new AbortController();
  const stop = /* @__PURE__ */ __name(() => {
    observer.disconnect();
    letgo.abort();
  }, "stop");
  observer.observe(form);
  ["pointerdown", "keydown", "wheel"].forEach((type) => document.addEventListener(type, stop, { capture: true, passive: true, signal: letgo.signal }));
  return stop;
}, "keepInView");
const asModalform = /* @__PURE__ */ __name((data) => {
  const entries = [...data.entries()];
  entries.forEach(([name]) => data.delete(name));
  entries.forEach(([name, value]) => {
    if (typeof value === "string") {
      data.append(name, value.replace(/\r?\n/g, "\r\n"));
    }
  });
}, "asModalform");
export {
  asModalform,
  editorsIn,
  firstRefused,
  hiddenValues,
  isChanged,
  keepInView
};
//# sourceMappingURL=formdom.dev.js.map
