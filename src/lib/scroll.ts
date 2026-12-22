/**
 * Bring a section's start back into view after switching what it shows (a
 * dashboard tab), so a long panel doesn't leave you deep inside the next one.
 * Only scrolls up, and only when the element sits under the sticky header.
 */
export function revealSection(el: Element | null | undefined) {
  if (!el) return;
  const header = document.querySelector("header.sticky")?.getBoundingClientRect().height ?? 0;
  const top = el.getBoundingClientRect().top;
  if (top < header) {
    window.scrollTo({ top: window.scrollY + top - header - 8, behavior: "instant" as ScrollBehavior });
  }
}
