# HyperFrames episode template

This is a small technical starter, not a complete finished film. Read HyperFrames `/hyperframes` and `/hyperframes-cli` skills before expanding it. This root composition declares 1920×1080 and 60 FPS and mounts a single scene. Run `hyperframes check --json --snapshots` before rendering.

```powershell
npx hyperframes check --json --snapshots
npx hyperframes render --fps 60 --quality high --workers 1 --output renders/pilot.mp4
```
