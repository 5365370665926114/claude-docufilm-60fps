# Component library

Reusable motion helpers for Diplomata-style documentary scenes live in `diplomata-motion.js`.

## Usage

For self-contained chapter projects, copy this module to `chapters/<chapter>/assets/js/diplomata-motion.js` and import it from the chapter's module script:

```js
import {
  lineDraw,
  reveal,
  animateCounter,
  focusCamera,
  seededPoints,
  nodeDiagram
} from "./assets/js/diplomata-motion.js";
```

- `lineDraw(gsap, svgPath, { at, duration })`: draw an SVG path using its measured geometry.
- `reveal(gsap, element, { at, duration, y, scale })`: reveal an item with explicit start/end states.
- `animateCounter(gsap, element, { from, to, at, duration, decimals, formatter })`: animate a documented numeric value.
- `focusCamera(gsap, element, { at, duration, fromScale, toScale, fromX, toX, fromY, toY })`: restrained camera movement.
- `seededPoints(seed, count, width, height, padding)`: deterministic positions for sparse particles or map dots.
- `nodeDiagram(gsap, { nodes, edges, at, nodeDuration, edgeDuration, nodeStagger })`: sequence supplied connector paths and node elements.

## Determinism and layout rules

All animated values use `gsap.fromTo` with explicit initial and final states, so timeline seeking does not depend on playback history. `seededPoints` requires an explicit seed. Counters require a sourced value from the episode. Component code never creates map geography or historical evidence: the scene author must supply verified geometry and data.

Do not apply CSS transforms and GSAP transforms to the same element. Keep moving elements separate from timed `.clip` roots. Check each generated composition with the browser-based QC workflow and review the mobile and transition contact sheets.
