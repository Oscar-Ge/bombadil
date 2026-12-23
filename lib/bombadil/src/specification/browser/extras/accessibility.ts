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
  return {
    ariaSelected:
      element.getAttribute("aria-selected")?.trim().toLowerCase() ?? null,
    nativeSelected: element.matches("option")
      ? (element as HTMLOptionElement).selected
      : null,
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
