---
name: motion-component-library
description: Build and reuse deterministic SVG/GSAP components that follow the Diplomata cinematic visual lock.
---

# Motion component library

Read docs/DIPLOMATA_VISUAL_LOCK.md and config/visual-style.json before adding or changing components. Use the approved navy/cyan/blue/white/yellow/red palette and the 60 px grid. Search the project for a matching component first.

The reusable helper module is `src/components/diplomata-motion.js`. Prefer its tested helpers:
- `lineDraw(gsap, path, options)` for geometry-measured SVG stroke reveals.
- `reveal(gsap, element, options)` for opacity/position/scale entrances.
- `animateCounter(gsap, element, options)` only for sourced numeric values.
- `focusCamera(gsap, element, options)` for restrained, deterministic camera movement.
- `seededPoints(seed, count, width, height, padding)` for stable particle/map-dot positions.
- `nodeDiagram(gsap, {nodes, edges, ...})` for connected node reveals.

Copy the helper module into each self-contained chapter's local assets bundle before importing it; cloud renders do not assume a runtime import from the repository root. Add tests for new helpers and update `src/components/component-registry.json`.

Priorities: grid and local glow, line draw, outline icons, dot maps, node diagrams, verified counters, charts, timelines, evidence cards, status marks, focus camera and restrained parallax. Components must be time-seekable and render correctly at arbitrary frames at 60 FPS. Use GSAP fromTo with explicit initial and final states; never rely on a previously played timeline. Do not animate display/visibility/autoAlpha on timed clip roots. Never transform the same element in CSS and GSAP simultaneously. No Math.random without a fixed seed. Keep text as vector/HTML, not baked into generated imagery. Never draw or distort the supplied Diplomata character; use approved original poses only.
