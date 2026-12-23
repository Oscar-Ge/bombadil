import { getExposure } from "@antithesishq/bombadil/browser/dom";

/**
 * Reads DOM accessibility state inside an extractor, or returns null for a
 * missing element. Keeps ARIA tokens separate from live checkbox and radio
 * state so a specification can compare them. `programmaticallyExposed` is a
 * DOM estimate (rendered, outside inert and aria-hidden subtrees). It does
 * not query the browser's accessibility tree.
 */
export function getAccessibilityState(element: Element | null) {
  if (!element) return null;
  const input = element.matches("input[type=checkbox], input[type=radio]")
    ? (element as HTMLInputElement)
    : null;

  return {
    role: element.getAttribute("role"),
    ariaExpanded: element.getAttribute("aria-expanded"),
    ariaModal: element.getAttribute("aria-modal"),
    ariaLevel: element.getAttribute("aria-level"),
    ariaChecked:
      element.getAttribute("aria-checked")?.trim().toLowerCase() ?? null,
    nativeChecked: input?.checked ?? null,
    indeterminate: input ? input.type === "checkbox" && input.indeterminate : null,
    ...getExposure(element),
  };
}

/** Reads aria-selected and the live selection of a native option. */
export function getSelectionState(element: Element | null) {
  if (!element) return null;
  const ariaSelectedRaw = element.getAttribute("aria-selected");
  return {
    ariaSelectedRaw,
    ariaSelected: ariaSelectedRaw?.trim().toLowerCase() ?? null,
    nativeSelected: element.matches("option")
      ? (element as HTMLOptionElement).selected
      : null,
  };
}

/** A disabled fieldset can disable a control that has no disabled attribute. */
export function getDisabledState(element: Element | null) {
  if (!element) return null;
  return {
    ariaDisabled: element.getAttribute("aria-disabled"),
    disabledAttribute: element.hasAttribute("disabled"),
    nativeDisabled: element.matches(":disabled"),
  };
}

/** Reads possible label sources without choosing an accessible name. */
export function getLabelSources(element: Element | null) {
  if (!element) return null;
  return {
    ariaLabel: element.getAttribute("aria-label"),
    ariaLabelledBy: element.getAttribute("aria-labelledby"),
    title: element.getAttribute("title"),
    alt: element.getAttribute("alt"),
    textContent: element.textContent,
  };
}

/** Keeps aria-valuenow as text so an empty value stays distinct from zero. */
export function getRangeState(element: Element | null) {
  if (!element) return null;
  return {
    ariaValueNow: element.getAttribute("aria-valuenow"),
    nativeValue: element.matches("input[type=range]")
      ? (element as HTMLInputElement).valueAsNumber
      : null,
  };
}
