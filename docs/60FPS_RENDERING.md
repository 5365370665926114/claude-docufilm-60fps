# 60 FPS rendering contract

HyperFrames' current rendering documentation exposes `--fps 60`; normal video export supports 24, 30 and 60 FPS. GIF output is capped at 30 FPS and is not a delivery format for this project.

## Configuration

- Root composition: `data-width="1920"`, `data-height="1080"`, `data-fps="60"`.
- Render command: `npx hyperframes render --fps 60 --quality high --workers 1 --output renders/chapter.mp4`.
- Always validate the encoded file with `ffprobe`, not just project metadata.

## What 60 FPS means

- SVG/HTML/GSAP elements are evaluated at 60 frames per second.
- A video clip recorded at 30 FPS still contains 30 unique captured frames per second. Encoding it inside a 60 FPS container duplicates/interpolates frames; it does not create genuine new motion. Use 60 FPS-native animation for vector scenes.
- 60 FPS doubles the frame count compared with 30 FPS and can increase render time and output size. Keep the chapter workflow and one worker on smaller cloud runners. For cloud rendering, use `docs/CLOUD_RENDERING.md`.

## Final verification

```powershell
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate,pix_fmt -of json final.mp4
```

Expected: `width=1920`, `height=1080`, `r_frame_rate=60/1`, `avg_frame_rate=60/1` (minor variable-frame-rate differences are not intended for this pipeline), H.264 and `yuv420p`.
