#!/usr/bin/env node
/**
 * Assemble chapter MP4s produced by separate GitHub Actions matrix runners.
 * No chapter is re-rendered here; the job only downloads, validates and joins them.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { discoverProjects, resolveInsideRepo, validateMp4, ROOT } from "./render-pipeline.mjs";

function run(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, windowsHide: true, stdio: "inherit" });
    child.on("error", reject);
    child.on("close", code => code === 0 ? resolve() : reject(new Error(command + " exited with code " + code)));
  });
}

export async function collectChapterRenders(episodeDir) {
  const projects = await discoverProjects(episodeDir);
  const files = [];
  for (const project of projects) {
    const name = project === episodeDir ? "final" : path.basename(project);
    const file = path.join(episodeDir, "renders", name + ".mp4");
    try {
      await fs.access(file);
    } catch {
      throw new Error("Missing rendered chapter: " + file);
    }
    files.push({ project, file });
  }
  return files;
}

export async function assembleEpisode(episodeDir) {
  const chapters = await collectChapterRenders(episodeDir);
  for (const item of chapters) {
    const info = await validateMp4(item.file);
    console.log("[VALID] " + path.basename(item.file) + " | " + info.duration.toFixed(2) + "s");
  }

  const final = path.join(episodeDir, "final.mp4");
  const temp = final + "." + process.pid + ".tmp.mp4";
  await fs.rm(temp, { force: true });

  if (chapters.length === 1) {
    await fs.copyFile(chapters[0].file, temp);
    await validateMp4(temp);
    await fs.rm(final, { force: true });
    await fs.rename(temp, final);
    console.log("[OK] Single chapter copied to final.mp4 without re-encoding.");
    return final;
  }

  const rendersDir = path.join(episodeDir, "renders");
  const list = path.join(rendersDir, ".assemble-" + process.pid + ".txt");
  await fs.mkdir(rendersDir, { recursive: true });
  const contents = chapters.map(x => {
    const safe = x.file.split(path.sep).join("/").replaceAll("'", "'\\''");
    return "file '" + safe + "'";
  }).join("\n") + "\n";
  await fs.writeFile(list, contents, "utf8");

  try {
    try {
      await run("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", temp], ROOT);
      await validateMp4(temp);
    } catch (error) {
      console.warn("[WARN] Stream-copy concat failed; re-encoding master: " + error.message);
      await fs.rm(temp, { force: true });
      await run("ffmpeg", [
        "-y", "-f", "concat", "-safe", "0", "-i", list,
        "-map", "0:v:0", "-map", "0:a?",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18",
        "-r", "60", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart", temp,
      ], ROOT);
      await validateMp4(temp);
    }
    await fs.rm(final, { force: true });
    await fs.rename(temp, final);
    const info = await validateMp4(final);
    console.log("[OK] " + path.relative(ROOT, final) + " | " + (info.duration / 60).toFixed(2) + " min");
    return final;
  } catch (error) {
    await fs.rm(temp, { force: true });
    throw error;
  } finally {
    await fs.rm(list, { force: true });
  }
}

async function main(argv) {
  const args = argv.slice();
  if (args.length !== 2 || args[0] !== "--episode") {
    throw new Error("Usage: node scripts/assemble-episode.mjs --episode episodes/<slug>");
  }
  const episode = resolveInsideRepo(args[1]);
  await assembleEpisode(episode);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => {
    console.error("[ASSEMBLY ERROR] " + error.message);
    process.exitCode = 1;
  });
}
