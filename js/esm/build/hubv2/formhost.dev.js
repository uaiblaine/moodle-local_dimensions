var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Core's form inside an element the workspace drew: core_form/dynamicform draws, validates and saves it, and this
 * module gives it what core_form/modalform gives a form in a dialogue.
 *
 * - One save at a time, and one no-submit button at a time.
 * - What was typed survives a refusal, and so does the knowledge that it was typed: the server draws a new form, which
 *   core_form/changechecker takes for untouched.
 * - After a refusal of the server the focus goes to the field it is about; before one, core's validation sends it.
 * - A failed request frees the form's own buttons, which dynamicform leaves disabled.
 * - The same values are sent (formdom.asModalform).
 * - The help icons work as in a dialogue of core's.
 * - While a save is out the page still asks before it is left: core takes the form for saved as it is sent, and an
 *   expired session sends the page to the login without an answer.
 *
 * Nothing here knows React: the element is the caller's, and its content core's.
 *
 * @module     local_dimensions/hubv2/formhost
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import {
  asModalform,
  editorsIn,
  firstRefused,
  isChanged,
  keepInView,
  placeNamed,
  quietValues,
  refusalIn
} from "./formdom";
import { PATIENCE, nextPhase, takes } from "./formphase";
const BODY_RENDERED = "core/modal:bodyRendered";
const hostForm = /* @__PURE__ */ __name((host, modules, request, tell) => {
  const { DynamicForm, checker } = modules;
  const core = new DynamicForm(host, request.formclass);
  let phase = "loading";
  let form = null;
  let carried = false;
  let quiet = null;
  let patience;
  let stopped = false;
  let pressed = "";
  let unread = "";
  let letgo = null;
  const happen = /* @__PURE__ */ __name((happening) => {
    phase = nextPhase(phase, happening);
    window.clearTimeout(patience);
    if (phase === "saving") {
      patience = window.setTimeout(() => happen("waited"), PATIENCE);
    }
    tell.phase(phase);
  }, "happen");
  const changed = /* @__PURE__ */ __name(() => carried || form !== null && isChanged(form, quiet, editorsIn(form)), "changed");
  const watchAgain = /* @__PURE__ */ __name(() => {
    if (form) {
      checker.resetFormDirtyState(form);
      if (carried) {
        checker.markFormAsDirty(form);
      }
    }
  }, "watchAgain");
  const onDrawn = /* @__PURE__ */ __name(() => {
    const next = host.querySelector("form");
    if (!next || next === form) {
      return;
    }
    if (form) {
      checker.resetFormDirtyState(form);
    }
    const redrawn = phase === "redrawing";
    form = next;
    quiet = null;
    checker.watchForm(form);
    watchAgain();
    host.dispatchEvent(new CustomEvent(BODY_RENDERED, { bubbles: true }));
    happen("drawn");
    if (redrawn) {
      [...form.querySelectorAll("[name]")].find((field) => field.getAttribute("name") === pressed)?.focus();
    }
  }, "onDrawn");
  const observer = new MutationObserver(onDrawn);
  observer.observe(host, { childList: true });
  ["pointerdown", "keydown"].forEach((type) => host.addEventListener(type, () => {
    if (quiet === null && form) {
      quiet = quietValues(form);
    }
  }, true));
  const onSent = /* @__PURE__ */ __name((event) => {
    if (event.target === form && phase === "saving") {
      watchAgain();
    }
  }, "onSent");
  window.addEventListener("submit", onSent);
  host.addEventListener("formdata", (event) => asModalform(event.formData));
  host.addEventListener(core.events.SUBMIT_BUTTON_PRESSED, (event) => {
    if (!takes(phase, "submit")) {
      event.preventDefault();
      return;
    }
    letgo?.();
    carried = changed();
    happen("submit");
  });
  host.addEventListener(core.events.NOSUBMIT_BUTTON_PRESSED, (event) => {
    if (!takes(phase, "nosubmit")) {
      event.preventDefault();
      return;
    }
    carried = changed();
    pressed = event.detail?.getAttribute("name") ?? "";
    happen("nosubmit");
  });
  host.addEventListener(core.events.CLIENT_VALIDATION_ERROR, () => {
    watchAgain();
    happen("refused");
  });
  host.addEventListener(core.events.SERVER_VALIDATION_ERROR, () => {
    if (stopped) {
      tell.refusedlate(unread);
      return;
    }
    onDrawn();
    happen("refused");
    const field = form ? firstRefused(form) : null;
    if (form && field) {
      field.focus();
      letgo = keepInView(form, field);
    }
  });
  host.addEventListener(core.events.ERROR, (event) => {
    event.preventDefault();
    core.enableButtons();
    watchAgain();
    happen("failed");
    tell.failed(event.detail);
  });
  host.addEventListener(core.events.FORM_SUBMITTED, (event) => {
    event.preventDefault();
    window.clearTimeout(patience);
    tell.saved(event.detail);
  });
  return {
    /**
     * The form's phase now, ahead of the window's next drawing.
     *
     * @returns {string} The phase.
     */
    phase: /* @__PURE__ */ __name(() => phase, "phase"),
    drawn: core.load(request.args),
    /**
     * Ask for a save. An event and not requestSubmit(), which would put the browser's own validation in front of
     * core's; modalform does not either.
     *
     * @returns {void}
     */
    submit: /* @__PURE__ */ __name(() => {
      if (takes(phase, "submit")) {
        form?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      }
    }, "submit"),
    changed,
    /**
     * Open the form at a place, once: its section opened, the place brought into view and held there while the
     * editors above it are drawn, the focus on its first control.
     *
     * @param {string} name The name of a section or a field.
     * @returns {boolean} Whether the form has such a place.
     */
    openAt: /* @__PURE__ */ __name((name) => {
      const found = form ? placeNamed(form, name) : null;
      if (!form || !found) {
        return false;
      }
      found.opener?.click();
      const control = found.control();
      control?.focus({ preventScroll: true });
      found.place.scrollIntoView({ block: "start" });
      letgo?.();
      letgo = control ? keepInView(form, control, found.place) : null;
      return true;
    }, "openAt"),
    /**
     * Give the values up.
     *
     * @returns {void}
     */
    forget: /* @__PURE__ */ __name(() => {
      if (form) {
        core.notifyResetFormChanges();
      }
    }, "forget"),
    /**
     * Let go of the element. An answer still on its way would draw a form nobody sees, and its scripts would look
     * for its fields in the page. What it says is still told: a save the person stopped waiting for may go through.
     *
     * @returns {void}
     */
    stop: /* @__PURE__ */ __name(() => {
      stopped = true;
      observer.disconnect();
      letgo?.();
      window.clearTimeout(patience);
      window.removeEventListener("submit", onSent);
      core.updateForm = (answer) => {
        unread = refusalIn(answer?.html ?? "");
        return null;
      };
    }, "stop")
  };
}, "hostForm");
export {
  hostForm
};
//# sourceMappingURL=formhost.dev.js.map
