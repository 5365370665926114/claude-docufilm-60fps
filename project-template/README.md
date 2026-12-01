# HyperFrames episode template

This is a small technical starter, not a complete finished film. Read HyperFrames `/hyperframes` and `/hyperframes-cli` skills before expanding it. This root composition declares 1920×1080 and 60 FPS and mounts a single scene. Run lint/check/snapshot before rendering.

```powershell
npx hyperframes lint
npx hyperframes check --json
npx hyperframes snapshot --review
npx hyperframes render --fps 60 --quality delivery --workers 1 --output renders/pilot.mp4
```
