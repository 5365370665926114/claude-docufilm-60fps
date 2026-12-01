# Style guide — dark documentary line-art

## Canvas

- 16:9, 1920×1080, 60 fps.
- Background: `#03060D` (near-black navy); alternate surface `#080F1B`.
- Use a soft radial halo only behind the active cluster; no broad blue gradient covering the entire frame.

## Palette

| Token | Hex | Usage |
|---|---|---|
| `bg` | `#03060D` | base canvas |
| `surface` | `#08111F` | quiet cards/panels |
| `line` | `#D4DEE9` | main outline |
| `muted` | `#8190A3` | secondary outline/labels |
| `blue` | `#58A6FF` | data, active route, main highlight |
| `cyan` | `#65D8F2` | secondary data emphasis |
| `amber` | `#F3BD55` | attention, questions, chronology |
| `green` | `#40D99A` | verified/healthy/secure state |
| `red` | `#FF6474` | error/risk/negative state |
| `white` | `#F4F7FB` | main text |

## Stroke and glow

- Primary stroke: 2.0–2.5 px at 1920×1080; secondary: 1.4–1.8 px.
- Round caps and joins on most technical drawings.
- Use `filter: drop-shadow(...)` or a restrained SVG glow only on the active focal line. Avoid thick neon tubes.
- Dots: consistent radius and spacing; do not make noisy random star fields.
- Card borders are thin and low-opacity; use no more than one strong glow cluster per scene.

## Typography

- Inter: narration-support labels and headings.
- IBM Plex Mono or Space Mono: numbers, dates, data labels, codes and IDs.
- Keep labels concise. Use clear hierarchy, not giant headline text everywhere.
- At 360 px phone preview, every meaningful line must still be readable.

## Documentary photos and cutouts

- Photographs are occasional evidence anchors, not the base layer of every scene.
- Prefer a real source image for a named person, real place, historical building, device, machine, newspaper or document. Keep the source page and rights metadata beside the file.
- A cutout may sit above the dark canvas with a very restrained edge light; a document/building image may sit inside a thin technical frame. Avoid loud borders and sticker-like shadows.
- If background removal is needed, use the optional local `rembg[cpu]` workflow and retain the untouched original. Never remove context that is important evidence.
- Do not use a modern generic stock photo to imply a historical scene. Mark illustrative reconstructions clearly.

## Motion grammar

- Line draw: 0.25–1.0 s according to path length.
- Icon reveal: opacity + short scale, 0.25–0.45 s, ease-out.
- Data count: only use a count-up when the value is real and the narration gives a countable quantity.
- Bar/line chart: reveal in the same order as the narration; never animate fabricated values.
- Camera push: 4–10% scale over 1–3 s; ease smoothly, no jarring zoom.
- Connectors: draw from source node to destination; keep the causal direction obvious.
- Use match cuts/morphs to connect related ideas; avoid transitions purely for decoration.
- Render vector elements at 60 FPS. Do not fake frame rate by duplicating 30 FPS source frames.

## Layout rules

- One main visual claim per shot.
- Keep the focal cluster in the center 70% of the frame; labels inside title-safe areas.
- Leave negative space. Secondary context may sit at the sides but must not compete with the main diagram.
- Avoid full-screen walls of text; use narration for full context, screen for visual anchors.
- Numbers are aligned and formatted consistently; use monospaced digits where possible.

## No-go list

- No purple as a primary color.
- No cartoon emojis or random stock stickers.
- No overdone glitch, chromatic aberration or cyberpunk neon.
- No constant particles or constant camera shake.
- No same whoosh sound on every cut.
- No text clipping, microtext, random data, decorative charts with made-up values.
