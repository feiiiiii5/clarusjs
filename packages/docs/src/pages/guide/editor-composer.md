---
title: "Rich text editor"
group: "Interactivity"
order: 12
description: "@clarusjs/editor: parts you put together (a field that's a textarea with no JavaScript, then the editor; a toolbar, suggestions for @ / and :, a count, Send), behaviours to build your own with [use], and validate and renderHTML on the server."
---

# Rich text editor

<p class="lead"><code>@clarusjs/editor</code> is a rich text editor made for clarusjs: an island whose value is a signal you bind with <code>[(value)]</code>, checked and rendered on the server, built on ProseMirror. It comes in layers: parts you put together, the behaviours they're made from, and the core under both.</p>

<composerDemo />

Three kinds of product need rich text: a **composer** (chat and comments), a **rich field** (a CMS body, a form field) and a **document editor**. The parts make a composer today (below); the others will be built from the same core. If plain text, or Markdown typed into a `<textarea>`, is enough, use that: it costs nothing.

```sh
pnpm add @clarusjs/editor
```

## Parts

The editor comes as small parts you put together, each its own island. Use them as they are, or read them and build your own from the [behaviours](#behaviours) they're made of.

```tscl
@import editorField from '@clarusjs/editor/components/field.tscl'
@import editorToolbar from '@clarusjs/editor/components/toolbar.tscl'
@import editorTool from '@clarusjs/editor/components/tool.tscl'
@import editorSuggestions from '@clarusjs/editor/components/suggestions.tscl'
@import editorSend from '@clarusjs/editor/components/send.tscl'

<editorField attach="interaction" [id]="'msg'" [label]="'Reply'" [maxLength]="2000" [(value)]="draft"
  (send)="post($event.value)" (files)="upload($event.files)" />
<editorToolbar [field]="'msg'">
  <editorTool command="bold" label="Bold">B</editorTool>
</editorToolbar>
<editorSuggestions [field]="'msg'" char="@" (search)="$event.respond(people($event.query, $event.signal))" />
<editorSend [field]="'msg'" />
```

- **`<editor-field>`** is the editor. Enter sends: `(send)` gets the value, then it clears (a send cancelled with `$info.cancel()` keeps the text). **Shift+Enter** is a new line. In a code block Enter is a new line and **Ctrl/⌘+Enter** sends; with `[enterSends]="false"` Enter is always a new line. Markdown as you type: `**bold**`, `*italic*`, `` `code` ``, three backticks for a code block. Files pasted or dropped go to `(files)` as `File`s, never into the text. `[codeBlocks]` and `[mentions]` turn those off.
- The other parts name the field with **`field="its id"`**, like `<label for>`, and wire up when its editor runs, whether they load before it or after: **`<editor-toolbar>`** with **`<editor-tool command="bold">`** (`italic`, `code`, `link`, `codeBlock`, `undo`, `redo`), **`<editor-suggestions>`** for `@`, `/` and `:`, **`<editor-count>`**, **`<editor-send>`**, and **`<editor-files>`** (a file picker for `(files)`).
- The parts are headless: `@clarusjs/ui` styles them by `data-part`, and a class on a part's tag lands on its top-level element (on the field, its box). Their [page on ui.clarusjs.com](https://ui.clarusjs.com/components/editor) has the API; the [chat composer](https://ui.clarusjs.com/blocks/chat-composer) and [comment box](https://ui.clarusjs.com/blocks/comment-box) there are whole examples to copy.

## Loading

From the server `<editor-field>` is a plain `<textarea>`: people can type, and with `[name]` inside a form, post, all with no JavaScript. With `attach="interaction"` its code loads the first time someone focuses it, and the editor takes over with what they typed and where the caret was: nothing is lost. The other parts load no editor code of their own; ProseMirror (most of the editor's 85 KB gzip, a whole chat composer's worth) loads with the field, when someone uses it.

With JavaScript, a send that isn't cancelled also posts the form, when the field has a `[name]` and is inside one, so a form handler works either way. The field posts `<name>-format` beside the value: `text` from the bare textarea, `json` or `html` from the editor; pass it to `validate()`.

The textarea's text comes from `plainText(value, format)`, from `@clarusjs/editor/plain-text`, which loads no editor code and runs on the server: paragraphs apart by a blank line, a hard break as a line break, a mention as `@label`. It takes every format a field posts: `'json'`, `'html'`, and `'text'`, which comes back as it was typed, with its line endings as `\n` (a form sends `\r\n`) and nothing trimmed. Use it for a preview or a notification's text too, straight from a post. A value it can't read, or a format it doesn't know, gives `''`, never an error.

```ts
import { plainText, type Format } from '@clarusjs/editor/plain-text'

plainText('<p>Hi</p><p>there</p>', 'html') // 'Hi\n\nthere'
const preview = plainText(form.get('message'), form.get('message-format') as Format)
```

## Format

The value is ProseMirror JSON by default, or HTML with `[format]="'html'"`: chosen when you create it, received and emitted that way, and what you store.

## Mentions

`@` asks `(search)` for people: answer with `$event.respond(items)` (or a promise of them), each `{ id, label }`. A newer query aborts the older one (`$event.signal`), and answers are cached by query. A mention is stored as a node with its `id` and `label`, and renders as `<span data-mention="id">@label</span>`. Whether that id exists is yours to check on the server.

## Suggestions

The lists after `@`, `/` and `:` work like a combobox: the editor keeps focus, ↑ and ↓ move, Enter or Tab picks, Escape closes, and a screen reader hears how many results came.

- **`/`** lists `[commands]` (`{ id, label, keywords? }`); choosing one removes what was typed and sends `(command)` with its `id` and the `editor`, to change the text (`$event.editor.run('bold')`).
- **`:`** suggests emoji (after two characters): GitHub's shortcodes first (`:+1:`, `:tada:`), then words of the name (`:thumbs_up`) and tags (`:happy`). The list (Unicode's emoji, grouped as Unicode groups them) loads the first time someone types `:`.

To build your own `:` list on the [`suggestion`](#behaviours) behaviour, use the part's helpers, from `@clarusjs/editor` (or `@clarusjs/editor/suggestion`):

- **`searchEmoji(query, limit = 8)`** resolves to the emoji for what's typed after `:`, best first: a shortcode that is the query (`+1`), one that starts with it, a word of the name (underscores for spaces), then a tag. Each is `{ id, label, char, name, group, subgroup, aliases, tags }`, so it can go straight to `search`.
- **`loadEmoji()`** resolves to the whole list, loaded as its own chunk on the first call, for a picker of your own.

```ts
search: (q) => searchEmoji(q),
pick: (item, range, e) => e.view.dispatch(e.view.state.tr.insertText(item.char, range.from, range.to)),
```

## Limits

`[maxLength]` shows a count and disables Send past it. Length is counted in graphemes, as people count: a family emoji is one, and a mention counts as its label. The server counts the same way.

## On the server

Whatever the browser sends, check it with the same extensions before you store it. `validate()` parses the value (JSON, or HTML with ProseMirror's own parser over a small DOM), keeps only what the schema allows, refuses any URL that isn't safe, and checks the length:

```ts
import { composerExtensions } from '@clarusjs/editor'
import { renderHTML, validate } from '@clarusjs/editor/server'

const result = validate(form.get('message'), composerExtensions(), { format: form.get('message-format'), maxLength: 2000 })
if (!result.ok) return new Response(result.error, { status: 422 })
await db.messages.insert({ body: result.doc })

// A page showing messages ships no editor: their HTML, escaped, with safe links.
const html = renderHTML(message.body, composerExtensions())
```

`@clarusjs/editor/server` imports no view code. `composerExtensions()` with the same options gives the same list, so its schema is built once.

## The core

```ts
import { createEditor, composerExtensions } from '@clarusjs/editor'

const editor = createEditor({ element, extensions: composerExtensions(), format: 'json', onSend: post })
effect(() => console.log(editor.length.get()))
editor.run('bold')
```

`createEditor()` returns:

- **`value`**: a signal of the document in the chosen format. Set it to replace the document.
- **`length`**: a signal of the length in graphemes, a mention counting as its label. **`maxLength`** is the limit, if any, and **`over`** is a signal of whether the length is past it.
- **`state`**: a signal of the ProseMirror state after every change, the selection's included. Read it for a toolbar of your own.
- **`run(name, ...args)`** and **`can(name, ...args)`**: run a command by name (`bold`, `link`, `undo`, an extension's), or ask whether it can run.
- **`active(name)`**: whether a mark or block is active at the selection.
- **`addPlugin(spec)`**: adds a ProseMirror plugin ahead of the editor's own, and returns a function that removes it. See [Extending the editor](#extending-the-editor).
- **`send()`**, **`clear()`**, **`focus()`** and **`destroy()`**.
- **`view`** and **`schema`**: the ProseMirror view and schema, for what the rest doesn't cover.

Without `onSend` the editor has no send, as for a document rather than a composer: Enter is a new line, Ctrl/⌘+Enter is left to an extension or a plugin to bind, and `send()` returns `false`. `value` is already the new document when a plugin view's `update()` runs.

## Extensions

An extension is a plain object: the nodes and marks it adds, its commands by name, keys, input rules and ProseMirror plugins, and the extensions it `requires` or `conflicts` with. A node's or mark's `render` describes its HTML without a DOM, so the server renders with the same specs.

```ts
import { defineExtension } from '@clarusjs/editor'

const highlight = defineExtension({
  name: 'highlight',
  marks: { highlight: { parseDOM: [{ tag: 'mark' }], render: () => ['mark', 0] } },
})
```

ProseMirror itself (`Plugin`, `PluginKey`, `Decoration`, `DecorationSet`, `NodeSelection`, `Fragment`, `toggleMark`, `InputRule`, `keymap` and the rest of `prosemirror-model`, `-state`, `-view`, `-transform`, `-commands`, `-inputrules`, `-keymap` and `-history`) comes from **`@clarusjs/editor/pm`**: the same copies the editor runs on, so there's nothing else to install. A `prosemirror-*` package of your own at another version is a second copy, and ProseMirror's identity checks fail between the two.

```ts
import { Plugin, Decoration, DecorationSet } from '@clarusjs/editor/pm'
```

### An extension, live

Here an extension adds a highlight mark: its command (for the toolbar's button), a key (**Ctrl/⌘+Shift+H**) and an input rule (two equals signs on each side of a word). The editor is mounted with [`[use]`](#behaviours), with the composer's extensions and this one, and its value, HTML here, shows below it as you type. Change the code and the editor follows; **Open in playground** takes it to the full playground.

```tscl :embed [A highlight extension]
<script>
  import { effect } from 'clarusjs/runtime'
  import { composerExtensions, defineExtension, editor, editorOf, toolbar } from '@clarusjs/editor'
  import { InputRule, toggleMark } from '@clarusjs/editor/pm'

  // An extension: a mark, the command that toggles it, a key, and an input rule (==text== as you type).
  const highlight = defineExtension({
    name: 'highlight',
    // inclusive: false, so text typed after a highlight isn't highlighted too.
    marks: { highlight: { inclusive: false, parseDOM: [{ tag: 'mark' }], render: () => ['mark', 0] } },
    commands: (schema) => ({ highlight: () => toggleMark(schema.marks.highlight) }),
    keys: (schema) => ({ 'Mod-Shift-h': toggleMark(schema.marks.highlight) }),
    inputRules: (schema) => [
      // After a space or at the start, and not around spaces: `a == b` stays as typed.
      new InputRule(/(^|\s)==([^=\s][^=]*?)==$/, (state, [, space, text], start, end) =>
        state.tr.replaceWith(start + space.length, end, schema.text(text, [schema.marks.highlight.create()])),
      ),
    ],
  })

  let field
  let html = state('')
  // Mounted with [use]: the editor, with the composer's extensions and this one.
  const mount = (el) => {
    field = el
    const dispose = editor(el, {
      extensions: [...composerExtensions(), highlight],
      format: 'html',
      label: 'Notes',
      value: '<p>Select some text and press <mark>Highlight</mark> (Ctrl+Shift+H), or type two equals signs on each side of a word.</p>',
    })
    const stop = effect(() => (html = String(editorOf(el).value.get())))
    return () => (stop(), dispose())
  }
</script>

<div class="notes">
  <div class="box" [use]="mount"></div>
  <!-- After the editor: toolbar() wires to the element the editor runs on. -->
  <div role="toolbar" aria-label="Formatting" [use]="(el) => toolbar(el, { editor: field })">
    <button type="button" data-command="bold" aria-label="Bold"><b>B</b></button>
    <button type="button" data-command="highlight">Highlight</button>
  </div>
  <pre>{{ html }}</pre>
</div>

<!-- global: the editor's text is ProseMirror's, not this template's, so scoped rules wouldn't reach it. -->
<style global>
  .notes { display: grid; gap: 8px; max-width: 520px; }
  .notes .box { border: 1px solid #8884; border-radius: 6px; padding: 8px 10px; min-height: 4lh; }
  .notes .box:has(:focus-visible) { outline: 2px solid #4f7cff; }
  .notes .box :focus-visible { outline: none; }
  .notes [aria-pressed='true'] { background: #4f7cff33; }
  .notes mark { background: #fde68a; color: #1c1917; }
  .notes pre { white-space: pre-wrap; font-size: 12px; opacity: 0.8; }
</style>
```

The built-in ones: `base` (paragraphs, text, hard breaks), `bold`, `italic`, `code`, `link` (URL-checked), `codeBlock`, `mention`, `markdownShortcuts`, `history`, `placeholder(text)`, and `composerExtensions()`, the composer's list.

`buildSchema(extensions)` gives the ProseMirror schema for a list: their nodes in order (the first is the top node, unless one is `doc`) and marks, each `render` used as `toDOM`. It throws, naming them, when an extension `requires` one that's missing, `conflicts` with one that's there, or defines a node or mark another one defines too. The editor and `validate()` build theirs with it; call it yourself for ProseMirror code of your own (`buildSchema(composerExtensions())`).

## Extending the editor

Everything below imports ProseMirror from `@clarusjs/editor/pm`.

**Order.** A key goes to the first handler that takes it. The order is:

1. Plugins added with `addPlugin()`, the latest first.
2. The editor's input-method guard: in Safari, the Enter that confirms a word goes no further.
3. Each extension's `keys`, in the order the extensions are listed.
4. The editor's Enter: send, or a new line.
5. Input rules.
6. ProseMirror's base keys (Backspace, Delete, arrows across nodes).
7. Each extension's `plugins`, then its `nodeViews`.

To take a key before the editor's Enter, bind it in an extension's `keys` or add a plugin with `addPlugin()`.

**Decorations** style or mark up a range without changing the document: search hits, a diff, ghost text. An extension's `plugins` gives the editor a plugin with a `decorations` prop:

```ts
import { defineExtension } from '@clarusjs/editor'
import { Decoration, DecorationSet, Plugin } from '@clarusjs/editor/pm'

const todos = defineExtension({
  name: 'todos',
  plugins: () => [new Plugin({
    props: {
      decorations(state) {
        const found: Decoration[] = []
        state.doc.descendants((node, pos) => {
          if (!node.isText) return
          for (const m of node.text!.matchAll(/TODO/g)) found.push(Decoration.inline(pos + m.index, pos + m.index + 4, { class: 'todo' }))
        })
        return DecorationSet.create(state.doc, found)
      },
    },
  })],
})
```

**Node views** draw a node with DOM of your own in the browser, such as a checkbox the person can tick. `nodeViews` maps node names to ProseMirror node view constructors. The server still renders the node's `render`.

```ts
import type { NodeViewConstructor } from '@clarusjs/editor/pm'

const checkbox: NodeViewConstructor = (node, view, getPos) => {
  const dom = document.createElement('input')
  dom.type = 'checkbox'
  dom.checked = node.attrs.checked
  dom.addEventListener('change', () => view.dispatch(view.state.tr.setNodeAttribute(getPos()!, 'checked', dom.checked)))
  return { dom }
}
const tasks = defineExtension({
  name: 'tasks',
  nodes: { check: { group: 'inline', inline: true, atom: true, attrs: { checked: { default: false } },
    parseDOM: [{ tag: 'input[type=checkbox]', getAttrs: (d) => ({ checked: (d as HTMLInputElement).hasAttribute('checked') }) }],
    render: (n) => ['input', { type: 'checkbox', ...(n.attrs.checked ? { checked: '' } : {}) }] } },
  nodeViews: () => ({ check: checkbox }),
})
```

**A key for a while**, such as Enter picking from a menu of your own while it's open: `addPlugin()` puts it ahead of everything else. The function it returns takes the key away again.

```ts
const remove = editor.addPlugin({ props: { handleKeyDown: (view, event) => event.key === 'Enter' && (pick(), true) } })
// once the menu closes
remove()
```

**A toolbar of your own** reads `editor.state` in an effect, so it updates on every change, the selection's included:

```ts
effect(() => {
  editor.state.get()
  boldButton.setAttribute('aria-pressed', String(editor.active('bold')))
  boldButton.disabled = !editor.can('bold')
})
```

These snippets run as written in the editor's tests (`packages/editor/test/extending.test.ts`).

## Behaviours

The parts are made of behaviours, each `(element, options) → dispose` for `[use]`, so you can build your own:

- **`editor`** makes an editor inside the element; `editorOf(element)` finds it again.
- **`toolbar`** wires buttons named by `data-command` (`bold`, `italic`, `code`, `link`, `codeBlock`) to it, with `aria-pressed`, `disabled` and one tab stop.
- **`suggestion`** opens a list for a trigger character, with your `search` and `pick`.
- **`content`** shows a value as the editor shows it (a sent message, a stored comment), through the schema.
- **`onEditor(id, wire)`** wires anything to the editor of the field with that id, now or once it runs: it's how the parts find their field.

```tscl
<script>
  import { composerExtensions, editor, toolbar } from '@clarusjs/editor'
  let field
  const mount = (el) => editor((field = el), { extensions: composerExtensions(), format: 'json', label: 'Note' })
</script>

<fragment>
  <div [use]="mount"></div>
  <div aria-label="Formatting" [use]="(el) => toolbar(el, { editor: field })">
    <button type="button" data-command="bold" aria-label="Bold">B</button>
  </div>
</fragment>
```
