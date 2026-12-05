# Make the founder's page

These rules apply to the page in chat and to the screenshots page in Code.

## Use the founder's design

- In Week 4, use the look agreed in this session. From Week 5 on, read `design.md` and `mark.svg` from the vault before writing the page. Read Words we use as well as Colours and Fonts. Use that tone in the heading, captions, buttons and any new copy. Keep original words as given when quoting.
- Fill the page's design tokens by job. Use the background, card, text, quiet text, button and button text colours where readers see them. Use the heading and body families on actual text. Apply the agreed weights and corners. If the design gives one family, use it for both. Reuse an agreed colour for another job only when the text still passes contrast.
- Use the founder's mark where the template calls for it. If part of the design is missing, use the brand details the founder has supplied. Use neutral styles for the remaining gaps and say which design input is unavailable in the hand-back. Build the page with what you have. For an unspecified font, use a local fallback such as `@font-face { font-family: Arial; src: local("Arial"); }` and a system font stack. Leave unused content slots out.
- In Code, use the current vault design for the screenshots page and check the rendered colours, type and mark against it. The renderer takes them from `apps/web/src/brand.ts`. If its values have drifted, apply the current design to the page and keep any app changes in the normal epic review. Prefer fonts embedded by the renderer. When a font cannot be loaded, use its fallback and say so.
- Keep the week's sections, controls and teaching diagrams. Use text, counts and prices from the agreed facts. Remove optional blocks without a source. A target, proposed example or planned date is labelled where it appears. Only describe a change, result or test as complete when the evidence supports it.

## Draw the picture for this business

- Find the subject in the founder's agreement or vault. Use a recognisable part of their product, a place where it is used or a customer action. Pick details that belong to this business. With few facts, draw the one known object or action. Put no names, contact details, real faces or supposed results in the picture.
- Draw it locally in an Excalidraw style. Use loose contours, rounded edges and a few offset lines. Vary the composition and shapes with the subject. Tie fills and strokes to the page's colours. A shared scene with a different mark is still a shared scene.
- Use `python3 <skill>/references/page_art.py <scene.json>` for inline SVG. The scene JSON has `width`, `height`, `description` and `paths`. Each path has SVG path data in `d` and can use a `fill` of `none`, `paper`, `card`, `surface`, `accent` or `ink`. Write the paths for this scene. The helper adds the loose second stroke and a short accessible description. Paste the SVG into the picture slot. Drawings use no downloads or outside scripts.
- If the founder supplies a relevant photo, use `--photo <file> --photo-alt "<description>"` to embed it in the page. Keep the scene ready in case the attachment cannot be embedded. A photo is optional. Do not pause, add a photo slot or search for a replacement. A caption calls a drawing a drawing where it could be read as evidence.
- In Code, run the same helper with `--screenshots-page <rendered-html>` after `screens.mjs --page` and before the lab page check. It fills the hero picture and leaves the journey screenshots and hosting diagram in the page. Keep screenshots as real records. A drawing never shows a step as passed.
