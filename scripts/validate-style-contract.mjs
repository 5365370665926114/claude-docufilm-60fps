#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFile(path.join(root, p), "utf8");
const fail = (message) => { console.error("[STYLE CONTRACT FAIL] " + message); process.exitCode = 1; };

const [styleText, videoText, index, scene, lock, guide] = await Promise.all([
  read("config/visual-style.json"),
  read("config/video-defaults.json"),
  read("project-template/index.html"),
  read("project-template/compositions/scene-01.html"),
  read("docs/DIPLOMATA_VISUAL_LOCK.md"),
  read("docs/STYLE_GUIDE.md")
]);

let style, video;
try { style = JSON.parse(styleText); } catch (e) { fail("config/visual-style.json: " + e.message); }
try { video = JSON.parse(videoText); } catch (e) { fail("config/video-defaults.json: " + e.message); }

if (style && video) {
  const required = {
    "canvas.background": style.canvas?.background === "#040916",
    "colors.cyan": style.colors?.cyan === "#46E1FF",
    "colors.blue": style.colors?.blue === "#468CFF",
    "colors.white": style.colors?.white === "#EEF4FF",
    "colors.yellow": style.colors?.yellow === "#FFCE40",
    "colors.red": style.colors?.red === "#FF4854",
    "grid": style.canvas?.grid_step_px === 60,
    "fps": style.motion?.fps === 60,
    "width": video.width === 1920,
    "height": video.height === 1080,
    "video fps": video.fps === 60
  };
  for (const [name, ok] of Object.entries(required)) {
    if (!ok) fail(name + " diverges from the approved visual contract.");
  }
}
for (const [name, content] of [["scene", scene], ["visual lock", lock], ["style guide", guide]]) {
  for (const token of ["#040916", "#46E1FF", "#FFCE40", "#FF4854"]) {
    if (!content.includes(token)) fail(name + " lacks " + token);
  }
}
for (const token of ['data-width="1920"', 'data-height="1080"', 'data-fps="60"']) {
  if (!index.includes(token)) fail("root template lacks " + token);
}
for (const token of ["window.__timelines['scene-01']", "gsap.timeline({paused:true})"]) {
  if (!scene.includes(token)) fail("scene template lacks " + token);
}
if (process.exitCode) process.exit(process.exitCode);
console.log("Visual style contract OK: Diplomata palette, grid, 1920x1080 and 60 FPS aligned.");
