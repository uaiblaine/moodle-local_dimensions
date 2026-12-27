var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * What the window around one of core's forms reads from the form's own markup, and the one thing it writes back: the
 * line ends of what is sent.
 *
 * Whether somebody changed something is core_form/changechecker's answer for this form alone (its own question,
 * isAnyWatchedFormDirty(), is about every form of the page), with what it cannot see: an editor whose text was saved to
 * its field as it lost the focus, and a field a script filled for the person without a word, as "Configure scale" fills
 * a hidden one and the calendar the three selects of a date.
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
const quietValues = /* @__PURE__ */ __name((form) => JSON.stringify([...form.querySelectorAll('input[type="hidden"], select')].filter((field) => !DISPLAY_FIELDS.test(field.name)).map((field) => [field.name, field instanceof HTMLSelectElement ? [...field.options].filter((option) => option.selected).map((option) => option.value) : field.value])), "quietValues");
const typing = /* @__PURE__ */ __name((form) => {
  const active = document.activeElement;
  if (!(active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement)) {
    return false;
  }
  const before = active.dataset.initialValue;
  return form.contains(active) && before !== void 0 && before !== active.value;
}, "typing");
const isChanged = /* @__PURE__ */ __name((form, quiet, editors) => form.dataset.formDirty === "true" || typing(form) || quiet !== null && quiet !== quietValues(form) || editors.some((editor) => editor.isDirty() || editor.undoManager?.hasUndo() === true), "isChanged");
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
const DESCRIBED = "data-described";
const focusRefused = /* @__PURE__ */ __name((form, drawn) => {
  const control = firstRefused(form, drawn);
  const words = control?.closest(".fitem")?.querySelector(".form-control-feedback");
  if (control && words && words !== control && words.id !== "") {
    const before = control.getAttribute("aria-describedby") ?? "";
    if (!before.split(" ").includes(words.id)) {
      control.setAttribute(DESCRIBED, before);
      control.setAttribute("aria-describedby", `${before} ${words.id}`.trim());
    }
  }
  control?.focus();
  return control;
}, "focusRefused");
const refusalIn = /* @__PURE__ */ __name((html) => [...new DOMParser().parseFromString(html, "text/html").querySelectorAll(".form-control-feedback")].map((words) => (words.textContent ?? "").replace(/\s+/g, " ").trim()).find((words) => words !== "") ?? "", "refusalIn");
const clearRefusals = /* @__PURE__ */ __name((form) => {
  form.querySelectorAll(".fitem.has-danger").forEach((field) => {
    field.classList.remove("has-danger");
    field.querySelectorAll(".is-invalid").forEach((control) => control.classList.remove("is-invalid"));
    field.querySelectorAll(".form-control-feedback").forEach((words) => {
      words.textContent = "";
      words.style.display = "";
    });
    field.querySelectorAll(`[${DESCRIBED}]`).forEach((control) => {
      const before = control.getAttribute(DESCRIBED) ?? "";
      control.removeAttribute(DESCRIBED);
      if (before === "") {
        control.removeAttribute("aria-describedby");
      } else {
        control.setAttribute("aria-describedby", before);
      }
    });
  });
}, "clearRefusals");
const placeNamed = /* @__PURE__ */ __name((form, name, drawn = isDrawn) => {
  const section = [...form.querySelectorAll("fieldset[id]")].find(({ id }) => id === `id_${name}` || id.startsWith(`id_${name}_`) && !id.slice(name.length + 4).includes("_"));
  const field = [...form.querySelectorAll("[name]")].find((element) => element.getAttribute("name") === name);
  const place = section ?? field?.closest(".fitem") ?? null;
  if (!place) {
    return null;
  }
  const toggle = place.closest("fieldset")?.querySelector('.fheader[aria-expanded="false"]') ?? null;
  return {
    place,
    opener: toggle,
    /**
     * The control the focus goes to, asked for once the section is open.
     *
     * @returns {HTMLElement|null} The control.
     */
    control: /* @__PURE__ */ __name(() => {
      const all = [...form.querySelectorAll("*")];
      const from = (section ? section.querySelector(".fcontainer") : field) ?? place;
      return all.slice(all.indexOf(from)).find((element) => element.matches(CONTROL) && !element.closest(".form-label-addon") && drawn(element)) ?? null;
    }, "control")
  };
}, "placeNamed");
const keepInView = /* @__PURE__ */ __name((form, field, place = null) => {
  if (typeof ResizeObserver === "undefined") {
    return () => void 0;
  }
  const observer = new ResizeObserver(() => {
    const target = document.getElementById(`${field.id}_ifr`) ?? field;
    if (document.activeElement === document.body) {
      target.focus({ preventScroll: true });
    }
    (place ?? target).scrollIntoView({ block: place ? "start" : "nearest" });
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
  clearRefusals,
  editorsIn,
  firstRefused,
  focusRefused,
  isChanged,
  keepInView,
  placeNamed,
  quietValues,
  refusalIn
};
//# sourceMappingURL=formdom.dev.js.map
