// The playground's styles.css to start from (#1389): the preview's default look, a small classless stylesheet so
// examples look finished without CSS of their own. It's a file in the playground: seen, changed, shared.
export const BASE_CSS = `/* The preview's default look: a small classless stylesheet, so examples look finished without CSS of their own.
   Everything is inside :where() (no specificity): an example's own <style> always wins. */
:where(:root) {
  color-scheme: light dark;
  --accent: #0b6e70;
  --accent-fg: #fff;
  --rule: color-mix(in srgb, CanvasText 18%, transparent);
  --muted: color-mix(in srgb, CanvasText 62%, transparent);
  --bad: #b3261e;
  --good: #1a7f37;
  --soft: color-mix(in srgb, var(--accent) 12%, transparent);
  --page: color-mix(in srgb, CanvasText 4%, Canvas);
  font:
    15px/1.55 system-ui,
    -apple-system,
    "Segoe UI",
    sans-serif;
}
@media (prefers-color-scheme: dark) {
  :where(:root) {
    --accent: #5fd3d5;
    --accent-fg: #0b1f20;
    --bad: #ff8a80;
    --good: #7ee787;
  }
}
/* The example on a card, centered on a soft page: it reads as a finished piece, not a stray widget in a corner. */
:where(body) {
  margin: 0;
  padding: 28px 16px;
  min-height: 100vh;
  box-sizing: border-box;
  background: var(--page);
  color: CanvasText;
}
:where(#out) {
  max-width: 560px;
  margin: 0 auto;
  padding: 24px;
  box-sizing: border-box;
  background: Canvas;
  border: 1px solid var(--rule);
  border-radius: 14px;
  box-shadow:
    0 1px 2px rgb(0 0 0 / 4%),
    0 10px 28px rgb(0 0 0 / 7%);
}
:where(#out) > :where(:last-child) {
  margin-bottom: 0;
}
/* As on a site (the handler's island style): an island's wrapper adds no box of its own. */
:where(cl-island) {
  display: contents;
}
:where(h1, h2, h3) {
  line-height: 1.25;
  margin: 0 0 12px;
}
:where(h1) {
  font-size: 24px;
}
:where(h2) {
  font-size: 19px;
}
:where(h3) {
  font-size: 16px;
}
:where(p) {
  margin: 0 0 12px;
}
:where(a) {
  color: var(--accent);
}
:where(code) {
  font:
    13px ui-monospace,
    SFMono-Regular,
    Menlo,
    monospace;
  background: color-mix(in srgb, CanvasText 8%, transparent);
  padding: 1px 5px;
  border-radius: 4px;
}
:where(ul, ol) {
  margin: 0 0 12px;
  padding-left: 22px;
}
:where(li) {
  margin: 4px 0;
}
:where(hr) {
  border: 0;
  border-top: 1px solid var(--rule);
  margin: 16px 0;
}
:where(table) {
  border-collapse: collapse;
  margin: 0 0 12px;
}
:where(th, td) {
  text-align: left;
  padding: 6px 10px;
  border-bottom: 1px solid var(--rule);
}
:where(button, input, select, textarea) {
  font: inherit;
  color: CanvasText;
}
:where(button) {
  min-height: 36px;
  padding: 6px 14px;
  border: 1px solid var(--rule);
  border-radius: 8px;
  background: color-mix(in srgb, CanvasText 5%, Canvas);
  cursor: pointer;
  font-weight: 500;
}
:where(button:hover) {
  border-color: var(--accent);
}
:where(button[type="submit"], form button:not([type])) {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-fg);
}
:where(button:disabled) {
  opacity: 0.55;
  cursor: not-allowed;
}
:where(form, fieldset) > :where(button) {
  justify-self: start;
}
:where(li button) {
  padding: 2px 10px;
  font-size: 13px;
  margin-left: 8px;
}
:where(input:not([type="checkbox"], [type="radio"], [type="range"]), select, textarea) {
  min-height: 38px;
  box-sizing: border-box;
  padding: 7px 10px;
  border: 1px solid var(--rule);
  border-radius: 8px;
  background: Canvas;
  min-width: 0;
}
:where(input[type="range"]) {
  accent-color: var(--accent);
  vertical-align: middle;
}
:where(input, select, textarea, button):focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
:where(input[type="checkbox"], input[type="radio"]) {
  accent-color: var(--accent);
  width: 16px;
  height: 16px;
  vertical-align: -3px;
}
:where(label) {
  font-weight: 500;
}
:where(label:has(input:not([type="checkbox"], [type="radio"]), select, textarea)) {
  display: grid;
  gap: 4px;
  max-width: 440px;
  margin: 0 0 12px;
}
:where(label:has(input[type="checkbox"], input[type="radio"])) {
  font-weight: 400;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
:where(form) {
  display: grid;
  gap: 12px;
  max-width: 440px;
  margin: 0 0 16px;
}
:where(form label, [data-cl-field] label) {
  margin: 0;
}
:where(form:has(> input, > button)) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  max-width: none;
}
:where(fieldset) {
  border: 0;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 12px;
  min-width: 0;
}
:where(legend) {
  font-weight: 600;
  font-size: 17px;
  margin-bottom: 4px;
}
/* clarusjs/forms: a field and its message, invalid fields, and multi-step forms (one step shows). */
:where([data-cl-field]) {
  display: grid;
  gap: 4px;
  max-width: 440px;
}
/* The message line is always there (empty or hidden: invisible), so an error showing up never moves the buttons
   below it: a click that starts as a field loses focus (and shows its error) still lands where it began. */
:where([data-cl-message]) {
  display: block;
  min-height: 1.3em;
  color: var(--bad);
  font-size: 13px;
  line-height: 1.3;
}
:where([data-cl-message][hidden]) {
  visibility: hidden;
}
:where([aria-invalid="true"]) {
  border-color: var(--bad);
}
:where([data-cl-steps] [data-cl-step]:not([data-cl-current])) {
  display: none;
}
:where([role="status"]:not(:empty)) {
  color: var(--good);
  font-weight: 500;
}
:where([role="alert"]) {
  color: var(--bad);
}
/* A list of items with actions (a to-do list): rows with a divider, the action at the end. */
:where(ul:has(> li > button)) {
  list-style: none;
  padding: 0;
  margin: 0 0 12px;
  border-top: 1px solid var(--rule);
}
:where(ul:has(> li > button) > li) {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 8px 2px;
  border-bottom: 1px solid var(--rule);
}
:where(ul:has(> li > button) > li > button) {
  margin-left: auto;
}
/* A listbox (a combobox's options, a select of your own): a panel of options, the active one marked. */
:where([role="listbox"]) {
  list-style: none;
  margin: 4px 0 0;
  padding: 4px;
  max-height: 240px;
  overflow: auto;
  background: Canvas;
  border: 1px solid var(--rule);
  border-radius: 10px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 10%);
}
:where([role="option"]) {
  margin: 0;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
}
:where([role="option"]:hover, [role="option"][data-highlighted]) {
  background: var(--soft);
}
:where([role="option"][aria-selected="true"]) {
  font-weight: 600;
  color: var(--accent);
}
/* Room between what the example puts at its top level (a button, then a line of text). Last: it sets only the top
   margin, which the element rules above (p, ul…) set to 0 with their shorthand. Margins collapse, so blocks that
   already have room don't get twice as much. */
:where(#out > * + *, #out > cl-island > * + *) {
  margin-top: 12px;
}
.cl-repl-error {
  color: var(--bad);
  white-space: pre-wrap;
  font:
    13px ui-monospace,
    monospace;
}
`
