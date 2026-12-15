// @clarusjs/editor's parts on their page, and the two blocks made of them: the chat composer and the comment box.
import { expect, test, type Page } from '@playwright/test'
import { axeViolations } from './helpers.ts'

async function chat(page: Page) {
  await page.goto('/view/chat-composer')
  const block = page.locator('.chat')
  return { block, field: block.getByRole('textbox', { name: 'Message' }), editable: block.locator('[contenteditable=true]') }
}

test('editor page: the parts load, the field takes over on first focus with what was typed, axe passes', async ({ page }) => {
  await page.goto('/components/editor')
  const demo = page.locator('.demo').first()
  expect(await axeViolations(page)).toEqual([])
  await expect(demo.locator('[data-command=bold]').first()).toBeDisabled() // nothing to run until the field's editor does
  await demo.getByRole('textbox', { name: 'Notes' }).click()
  await page.keyboard.type('Some notes')
  await expect(demo.locator('[contenteditable=true]')).toHaveText('Some notes')
  await expect(demo.locator('[data-command=bold]').first()).toBeEnabled()
  await expect(demo.locator('[data-part=count]')).toHaveText('10/1000')
})

test('chat: Enter sends a message shown as typed; Shift+Enter, @ mentions, :+1 emoji', async ({ page }) => {
  const { block, field, editable } = await chat(page)
  await field.click()
  await expect(editable).toBeFocused() // Markdown shortcuts are the editor's: typed into the textarea, they stay text
  await page.keyboard.type('line **one**')
  await page.keyboard.press('Shift+Enter')
  await page.keyboard.type('two @ma')
  await expect(page.getByRole('option', { name: 'Mara Okafor' })).toBeVisible()
  await page.keyboard.press('Enter')
  await page.keyboard.type(':+1')
  await expect(page.getByRole('option').first()).toHaveText('👍 :+1:')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  const message = block.locator('.messages li').first()
  await expect(message.locator('strong')).toHaveText('one')
  await expect(message.locator('br')).toHaveCount(1)
  await expect(message.locator('[data-mention="mara"]')).toHaveText('@Mara Okafor')
  await expect(message).toContainText('👍')
  await expect(editable).toHaveText('')
})

test('chat: one frame around the field and its footer (the field\'s own border is off); nothing overflows', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  const { block, field, editable } = await chat(page)
  await expect(field).toHaveCSS('border-top-width', '0px')
  await field.click()
  await expect(editable).toBeFocused()
  await page.keyboard.type('x'.repeat(160))
  await page.keyboard.press('Shift+Enter')
  await block.getByRole('button', { name: 'Code block' }).click()
  await page.keyboard.type('const longLine = "' + 'y'.repeat(160) + '"')
  for (let i = 0; i < 20; i++) await page.keyboard.press('Enter')
  const sizes = await block.locator('.composer').evaluate((el) => ({
    composer: el.scrollWidth - el.clientWidth,
    right: Math.max(0, Math.round(el.getBoundingClientRect().right - el.closest('.chat')!.getBoundingClientRect().right)),
    page: document.documentElement.scrollWidth - innerWidth,
  }))
  expect(sizes).toEqual({ composer: 0, right: 0, page: 0 })
  // axe on the block's page (the bare /view/ frame is no page of its own: no lang, main or h1)
  await page.goto('/blocks/chat-composer')
  expect(await axeViolations(page)).toEqual([])
})

test('comment box: Enter is a new line, Preview shows the draft, Cancel clears, Ctrl+Enter posts', async ({ page }) => {
  await page.goto('/view/comment-box')
  const box = page.locator('.comments')
  await box.getByRole('textbox', { name: 'Comment' }).click()
  const editable = box.locator('[contenteditable=true]')
  await expect(editable).toBeFocused()
  await page.keyboard.type('first')
  await page.keyboard.press('Enter')
  await page.keyboard.type('**second**')
  await expect(box.locator('.list li')).toHaveCount(0)
  await box.getByRole('button', { name: 'Preview' }).click()
  await expect(box.locator('.preview strong')).toHaveText('second')
  await box.getByRole('button', { name: 'Write' }).click()
  await box.getByRole('button', { name: 'Cancel' }).click()
  await expect(editable).toHaveText('')
  await editable.click()
  await page.keyboard.type('a comment')
  await page.keyboard.press('ControlOrMeta+Enter')
  await expect(box.locator('.list li')).toHaveText('a comment')
  await page.goto('/blocks/comment-box')
  expect(await axeViolations(page)).toEqual([])
})

test('editor page: at 1280px every tool shows; at 360px the rest are in More, nothing overflows, and More runs them', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/components/editor')
  const demo = page.locator('.demo').first()
  const toolbar = demo.getByRole('toolbar')
  await demo.getByRole('textbox', { name: 'Notes' }).click()
  await page.keyboard.type('Some notes')
  await expect(toolbar.locator('[data-part=tool]:visible')).toHaveCount(5)
  await expect(toolbar.locator('[data-part=tool-more]')).toBeHidden()
  await page.setViewportSize({ width: 360, height: 800 })
  await toolbar.evaluate((el) => { el.style.maxWidth = '120px' }) // the demo's toolbar is wide even at 360px: narrow it
  await expect(toolbar.locator('[data-part=tool-more]')).toBeVisible()
  const shown = await toolbar.locator('[data-part=tool]:visible').count()
  expect(shown).toBeLessThan(5)
  expect(await toolbar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.keyboard.press('Control+a')
  await toolbar.locator('[data-part=tool-more]').click()
  const menu = toolbar.getByRole('menu', { name: 'More' })
  await expect(menu.getByRole('menuitemcheckbox')).toHaveCount(5 - shown)
  await menu.getByRole('menuitemcheckbox', { name: 'Code block' }).click()
  await expect(menu).toBeHidden()
  await expect(demo.locator('[contenteditable=true] pre')).toHaveText('Some notes')
})
test('editor page at 390px: selecting text shows the bubble above it, inside the window; its tools run; Escape hides it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/components/editor')
  const demo = page.locator('.demo').first()
  const bubble = demo.locator('[data-part=bubble]')
  await demo.getByRole('textbox', { name: 'Notes' }).click()
  await page.keyboard.type('Select these words in the notes')
  await expect(bubble).toBeHidden()
  await page.keyboard.press('Shift+Home')
  await expect(bubble).toBeVisible()
  const box = (await bubble.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(390)
  await bubble.getByRole('button', { name: 'Bold' }).click()
  await expect(demo.locator('[contenteditable=true] strong')).toHaveText('Select these words in the notes')
  await expect(demo.locator('[contenteditable=true]')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(bubble).toBeHidden()
  await page.keyboard.press('End')
  await expect(bubble).toBeHidden()
})
test('#1415: a space typed after a mark is an ordinary space, not a no-break one', async ({ page }) => {
  const { field, editable } = await chat(page)
  await field.click()
  await expect(editable).toBeFocused() // the editor has the field: shortcuts apply
  // a page whose CSS sets the field's white-space to normal (or lacks ui.css): there Chromium types U+00A0 at a text
  // node's edge, unless the editor keeps pre-wrap on the field itself
  await page.addStyleTag({ content: '.chat [contenteditable] { white-space: normal }' })
  await page.keyboard.type('a **b** c and `d` e')
  await expect(editable.locator('strong')).toHaveText('b')
  await expect(editable.locator('code')).toHaveText('d')
  // the document, as the editor renders it: every space typed is U+0020
  expect(await editable.evaluate((el) => el.textContent)).toBe('a b c and d e')
})
