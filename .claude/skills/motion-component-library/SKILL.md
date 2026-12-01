---
name: motion-component-library
description: Build and reuse deterministic SVG/GSAP components that follow the Diplomata cinematic visual lock.
---

# Motion component library

Read docs/DIPLOMATA_VISUAL_LOCK.md and config/visual-style.json before adding or changing components. Use the approved navy/cyan/blue/white/yellow/red palette and the 60 px grid. Search the project for a matching component first.

Priorities: grid and local glow, line draw, outline icons, dot maps, node diagrams, verified counters, charts, timelines, evidence cards, status marks, focus camera and restrained parallax. Components must be time-seekable and render correctly at arbitrary frames at 60 FPS. Use GSAP fromTo with explicit initial and final states; never rely on a previously played timeline. Do not animate display/visibility/autoAlpha on timed clip roots. Never transform the same element in CSS and GSAP simultaneously. No Math.random without a fixed seed. Keep text as vector/HTML, not baked into generated imagery. Never draw or distort the supplied Diplomata character; use approved original poses only.
