---
'@clarusjs/content': minor
'@clarusjs/theme-docs': patch
---

`markdown({ playground: { href } })`: a code block marked `:playground` (```` ```tscl :playground ````) gets an "Open in playground" link, `href#<code>` with the code deflate-raw compressed and base64url encoded, as the clarusjs playground reads its share links. It is plain HTML with no script, styled through `.open-playground`; `label` renames it. theme-docs places the link beside the Copy button in a code block's header.
