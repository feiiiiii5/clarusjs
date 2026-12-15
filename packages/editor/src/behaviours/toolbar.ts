// The toolbar behaviour, for [use] on an element holding buttons: each button's data-command names a command it runs
// on the editor, with data-args (a JSON array) its arguments. aria-pressed follows what's active at the selection, disabled what can't run there; the toolbar is
// one tab stop, with the arrow keys between its buttons (ui-primitives' rovingFocus).
import { rovingFocus } from '@clarusjs/ui-primitives/roving-focus.js'
import { effect } from 'clarusjs/runtime'
import { editorOf } from '../core/registry.ts'

/**
 * A toolbar for the editor on `options.editor`; returns the dispose. The `link` button asks for an address, or
 * unlinks when a link is selected.
 * @example
 * <div aria-label="Formatting" [use]="(el) => toolbar(el, { editor: field })">
 *   <button type="button" data-command="bold" aria-label="Bold">B</button>
 *   <button type="button" data-command="heading" data-args="[2]" aria-label="Heading 2">H2</button>
 * </div>
 * @see https://clarusjs.com/guide/editor-composer#behaviours
 */
export function toolbar(el: HTMLElement, options: { editor: Element }): () => void {
  const ed = editorOf(options.editor)
  if (!ed) throw new Error('@clarusjs/editor: toolbar() needs the element the editor behaviour runs on')
  if (!el.hasAttribute('role')) el.setAttribute('role', 'toolbar')
  const buttons = () => [...el.querySelectorAll<HTMLButtonElement>('button[data-command]')]
  const stopRoving = rovingFocus(el, { orientation: 'horizontal' })
  /** A button's arguments: data-args as JSON (one value, or an array of them); null when it isn't JSON. */
  const argsOf = (b: HTMLElement): unknown[] | null => {
    if (b.dataset.args === undefined) return []
    try {
      const args: unknown = JSON.parse(b.dataset.args)
      return Array.isArray(args) ? args : [args]
    } catch {
      return null
    }
  }

  // keep the editor's selection (and focus) while a button is pressed
  const down = (e: MouseEvent) => { if ((e.target as Element).closest('button[data-command]')) e.preventDefault() }
  const click = (e: MouseEvent) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('button[data-command]')
    if (!button || !el.contains(button)) return
    const command = button.dataset.command!
    if (command === 'link') {
      // ponytail: the browser's prompt; a popover with an address field later
      if (ed.active('link')) ed.run('unlink')
      else {
        const href = prompt('Link address')
        if (href) ed.run('link', href.trim())
      }
    } else {
      const args = argsOf(button)
      if (args) ed.run(command, ...args)
    }
    ed.focus()
  }
  el.addEventListener('mousedown', down)
  el.addEventListener('click', click)

  const stop = effect(() => {
    ed.state.get()
    for (const b of buttons()) {
      const command = b.dataset.command!
      const args = argsOf(b)
      b.setAttribute('aria-pressed', String(!!args && ed.active(command, ...args)))
      b.disabled = command === 'link' ? false : !args || !ed.can(command, ...args) // link asks for its address: always there
    }
    // one Tab stop among the enabled buttons (rovingFocus gave none while every tool was disabled)
    const all = buttons()
    if (!all.some((b) => b.tabIndex === 0 && !b.disabled)) {
      const first = all.find((b) => !b.disabled)
      for (const b of all) b.tabIndex = b === first ? 0 : -1
    }
  })

  return () => {
    stop()
    stopRoving()
    el.removeEventListener('mousedown', down)
    el.removeEventListener('click', click)
  }
}
