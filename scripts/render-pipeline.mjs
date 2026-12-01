#!/usr/bin/env node
/**
 * Incremental HyperFrames episode renderer.
 * Only changed chapters are rendered; successful chapters survive failures and retries.
 */
import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HF_VERSION = "0.10.4";
const CACHE_VERSION = 2;
const EXCLUDED = new Set([".git", "node_modules", ".hyperframes", ".docufilm", "renders", "cache", "dist", "coverage"]);

export function parseArgs(argv) {
  const o = { episode: null, project: null, quality: "standard", workers: 1, force: false, docker: false, check: true, concat: true, visualReview: true };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const value = () => {
      if (!argv[i + 1] || argv[i + 1].startsWith("--")) throw new Error(`Missing value for ${flag}`);
      return argv[++i];
    };
    if (flag === "--episode") o.episode = value();
    else if (flag === "--project") o.project = value();
    else if (flag === "--quality") o.quality = value();
    else if (flag === "--workers") o.workers = Number(value());
    else if (flag === "--force") o.force = true;
    else if (flag === "--docker") o.docker = true;
    else if (flag === "--skip-check") o.check = false;
    else if (flag === "--skip-visual-review") o.visualReview = false;
    else if (flag === "--no-concat") o.concat = false;
    else if (flag === "--help") o.help = true;
    else throw new Error(`Unknown option: ${flag}`);
  }
  if (o.episode && o.project) throw new Error("Use --episode or --project, not both.");
  if (!o.help && !o.episode && !o.project) throw new Error("Provide --episode <path> or --project <path>.");
  if (!["draft", "standard", "high"].includes(o.quality)) throw new Error("--quality must be draft, standard or high.");
  if (!Number.isInteger(o.workers) || o.workers < 1 || o.workers > 8) throw new Error("--workers must be an integer from 1 to 8.");
  return o;
}

export function resolveInsideRepo(input) {
  const absolute = path.resolve(ROOT, input);
  const relative = path.relative(ROOT, absolute);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) throw new Error(`Path must stay inside the repository: ${input}`);
  return absolute;
}

async function exists(file) {
  try { await fs.access(file); return true; } catch { return false; }
}

export async function discoverProjects(episode) {
  const dir = path.join(episode, "chapters");
  const found = [];
  try {
    const names = (await fs.readdir(dir, { withFileTypes: true })).filter(x => x.isDirectory()).map(x => x.name).sort();
    for (const name of names) if (await exists(path.join(dir, name, "index.html"))) found.push(path.join(dir, name));
  } catch (e) { if (e.code !== "ENOENT") throw e; }
  if (found.length) return found;
  if (await exists(path.join(episode, "index.html"))) return [episode];
  throw new Error(`No index.html found under ${dir} or ${episode}`);
}

async function listFiles(root) {
  const files = [];
  async function walk(dir) {
    let entries;
    try { entries = await fs.readdir(dir, { withFileTypes: true }); }
    catch (e) { if (e.code === "ENOENT") return; throw e; }
    for (const item of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (item.isSymbolicLink()) continue;
      const full = path.join(dir, item.name);
      if (item.isDirectory()) { if (!EXCLUDED.has(item.name)) await walk(full); }
      else if (item.isFile()) files.push(full);
    }
  }
  await walk(root);
  return files;
}

async function hashFile(hash, file) {
  await new Promise((resolve, reject) => {
    const stream = createReadStream(file);
    stream.on("data", chunk => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", resolve);
  });
}

export async function fingerprint(project, episode, options) {
  const roots = [project, path.join(ROOT, "config")];
  if (episode !== project) roots.push(path.join(episode, "assets"), path.join(episode, "config"));
  const files = new Set([path.join(ROOT, "package.json"), path.join(ROOT, "package-lock.json")]);
  for (const root of roots) for (const file of await listFiles(root)) files.add(file);
  const hash = crypto.createHash("sha256");
  hash.update(JSON.stringify({ cache: CACHE_VERSION, renderer: HF_VERSION, ...options }));
  for (const file of [...files].sort()) {
    if (!(await exists(file))) continue;
    const relative = path.relative(ROOT, file).split(path.sep).join("/");
    const stat = await fs.stat(file);
    hash.update(`\n${relative}\0${stat.size}\0`);
    await hashFile(hash, file);
  }
  return hash.digest("hex");
}

function run(command, args, cwd, capture = false) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, windowsHide: true, stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit" });
    let stdout = "", stderr = "";
    if (capture) {
      child.stdout.setEncoding("utf8"); child.stderr.setEncoding("utf8");
      child.stdout.on("data", x => stdout += x); child.stderr.on("data", x => stderr += x);
    }
    child.on("error", reject);
    child.on("close", code => code === 0 ? resolve({ stdout, stderr }) : reject(new Error(`${command} exited ${code}${stderr ? `: ${stderr}` : ""}`)));
  });
}

async function hyperframes(args, capture = false) {
  const local = path.join(ROOT, "node_modules", ".bin", process.platform === "win32" ? "hyperframes.cmd" : "hyperframes");
  if (await exists(local)) {
    if (process.platform === "win32") return run("cmd.exe", ["/d", "/s", "/c", `"${local} ${args.map(x => `"${String(x).replaceAll('"', '\\"')}"`).join(" ")}"`], ROOT, capture);
    return run(local, args, ROOT, capture);
  }
  return run(process.platform === "win32" ? "npx.cmd" : "npx", ["--yes", `hyperframes@${HF_VERSION}`, ...args], ROOT, capture);
}

function parseJsonOutput(stdout, label) {
  try { return JSON.parse(stdout.trim()); }
  catch (error) { throw new Error(`${label} did not return valid JSON: ${error.message}. Output: ${stdout.slice(0, 1200)}`); }
}

function safeSegment(value) {
  return String(value).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "chapter";
}

async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(temp, JSON.stringify(value, null, 2) + "\n");
  await fs.rename(temp, file);
}

export async function runVisualReview(project, episode, key, opts = { check: true, visualReview: true }) {
  const chapterName = key === "." ? "root" : safeSegment(path.basename(project));
  const reviewDir = path.join(episode, ".docufilm", "visual-review", chapterName);
  await fs.mkdir(reviewDir, { recursive: true });

  if (opts.check) {
    console.log(`[QC] Browser check: ${key}`);
    const checkResult = await hyperframes([
      "check", project, "--json", "--snapshots", "--at-transitions",
      "--frame-check", "--safe-zone", "standard"
    ], true);
    const report = parseJsonOutput(checkResult.stdout, "HyperFrames check");
    await writeJson(path.join(reviewDir, "check-report.json"), report);
    if (report.ok !== true) throw new Error(`HyperFrames check failed for ${key}; inspect ${path.join(reviewDir, "check-report.json")}`);
    if (report.browserSkipped !== false) throw new Error(`Browser audit did not run for ${key}; layout, motion and contrast are not approved.`);
  }

  if (opts.visualReview) {
    console.log(`[QC] Review contact sheets: ${key}`);
    const previous = await fs.readdir(reviewDir);
    for (const name of previous) {
      if (/^review-.*\.(jpg|jpeg|png)$/i.test(name) || name === "snapshot-report.json") {
        await fs.rm(path.join(reviewDir, name), { force: true });
      }
    }
    const snapshotResult = await hyperframes([
      "snapshot", project, "--review", "--json", "--output", reviewDir
    ], true);
    const snapshotReport = parseJsonOutput(snapshotResult.stdout, "HyperFrames snapshot --review");
    await writeJson(path.join(reviewDir, "snapshot-report.json"), snapshotReport);
    if (snapshotReport.ok === false) throw new Error(`HyperFrames snapshot review failed for ${key}`);
    for (const required of ["review-beats.jpg", "review-phone.jpg"]) {
      if (!(await exists(path.join(reviewDir, required)))) throw new Error(`Missing visual review sheet: ${path.join(reviewDir, required)}`);
    }
    const names = await fs.readdir(reviewDir);
    const seams = names.filter(name => /^review-seam-.*\.jpg$/i.test(name)).length;
    console.log(`[QC OK] ${key}: beats + phone + ${seams} seam sheet(s)`);
  }
  return reviewDir;
}

export async function validateMp4(file) {
  const stat = await fs.stat(file).catch(() => null);
  if (!stat?.isFile() || stat.size < 1024) throw new Error(`Missing or empty MP4: ${file}`);
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=codec_name,width,height,r_frame_rate,avg_frame_rate,pix_fmt",
    "-show_entries", "format=duration", "-of", "json", file,
  ], ROOT, true);
  const data = JSON.parse(stdout), v = data.streams?.[0], issues = [];
  if (!v) throw new Error(`No video stream: ${file}`);
  if (v.width !== 1920 || v.height !== 1080) issues.push(`resolution ${v.width}x${v.height}`);
  if (v.r_frame_rate !== "60/1" || v.avg_frame_rate !== "60/1") issues.push(`FPS ${v.r_frame_rate}/${v.avg_frame_rate}`);
  if (v.codec_name !== "h264") issues.push(`codec ${v.codec_name}`);
  if (v.pix_fmt !== "yuv420p") issues.push(`pixel format ${v.pix_fmt}`);
  const duration = Number(data.format?.duration);
  if (!(duration > 0)) issues.push("invalid duration");
  if (issues.length) throw new Error(`MP4 validation failed (${issues.join(", ")}): ${file}`);
  return { bytes: stat.size, duration, codec: v.codec_name, width: v.width, height: v.height, fps: v.avg_frame_rate };
}

async function saveState(file, state) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  const { file: _cachePath, ...serializable } = state;
  await fs.writeFile(temp, JSON.stringify(serializable, null, 2) + "\n");
  await fs.rename(temp, file);
}

async function renderOne(project, episode, state, opts) {
  const key = path.relative(episode, project).split(path.sep).join("/") || ".";
  const renderOpts = { quality: opts.quality, workers: opts.workers, docker: opts.docker, fps: 60 };
  const digest = await fingerprint(project, episode, renderOpts);
  const outputDir = path.join(episode, "renders");
  const output = path.join(outputDir, project === episode ? "final.mp4" : `${path.basename(project)}.mp4`);
  const previous = state.chapters[key];
  if (!opts.force && previous?.status === "completed" && previous.fingerprint === digest && await exists(output)) {
    try {
      const valid = await validateMp4(output);
      if (opts.check || opts.visualReview) await runVisualReview(project, episode, key, opts);
      console.log(`[CACHE] ${key}: unchanged, valid MP4 reused`);
      return { key, digest, output, valid, skipped: true };
    } catch (e) { console.warn(`[CACHE] ${key}: invalid cached output; rerendering: ${e.message}`); }
  }
  await fs.mkdir(path.join(outputDir, ".tmp"), { recursive: true });
  const temp = path.join(outputDir, ".tmp", `${path.basename(project)}-${process.pid}.mp4`);
  await fs.rm(temp, { force: true });
  state.chapters[key] = { status: "running", fingerprint: digest, startedAt: new Date().toISOString() };
  await saveState(state.file, state);
  console.log(`[RENDER] ${key} | ${opts.quality} | ${opts.workers} worker(s)${opts.docker ? " | Docker" : ""}`);
  try {
    // Fail fast on layout, runtime, contrast and transition problems before the expensive render.
    if (opts.check || opts.visualReview) await runVisualReview(project, episode, key, opts);
    const args = ["render", project, "--fps", "60", "--quality", opts.quality, "--workers", String(opts.workers), "--output", temp];
    if (opts.docker) args.push("--docker");
    await hyperframes(args);
    const valid = await validateMp4(temp);
    await fs.rm(output, { force: true });
    await fs.rename(temp, output);
    state.chapters[key] = { status: "completed", fingerprint: digest, completedAt: new Date().toISOString(), output: path.relative(episode, output), ...valid, quality: opts.quality, workers: opts.workers, docker: opts.docker, visualReview: opts.visualReview ? "generated" : "skipped" };
    await saveState(state.file, state);
    console.log(`[OK] ${key} | ${(valid.duration / 60).toFixed(2)} min | ${(valid.bytes / 1048576).toFixed(1)} MB`);
    return { key, digest, output, valid, skipped: false };
  } catch (e) {
    await fs.rm(temp, { force: true });
    state.chapters[key] = { status: "failed", fingerprint: digest, failedAt: new Date().toISOString(), error: e.message };
    await saveState(state.file, state);
    throw e;
  }
}

async function concat(results, episode, state) {
  if (!results.length) return;
  const sig = crypto.createHash("sha256").update(JSON.stringify(results.map(x => [x.key, x.digest, x.valid.bytes]))).digest("hex");
  const final = path.join(episode, "final.mp4");
  if (state.master?.status === "completed" && state.master.signature === sig && await exists(final)) {
    try { await validateMp4(final); console.log("[CACHE] final.mp4: unchanged"); return; } catch {}
  }

  if (results.length === 1) {
    const temp = final + "." + process.pid + ".tmp.mp4";
    state.master = { status: "running", signature: sig };
    await saveState(state.file, state);
    try {
      await fs.copyFile(results[0].output, temp);
      await validateMp4(temp);
      await fs.rm(final, { force: true });
      await fs.rename(temp, final);
      state.master = { status: "completed", signature: sig, completedAt: new Date().toISOString() };
      await saveState(state.file, state);
      console.log("[OK] Master copied from the only chapter without re-encoding.");
    } catch (e) {
      await fs.rm(temp, { force: true });
      state.master = { status: "failed", signature: sig, error: e.message };
      await saveState(state.file, state);
      throw e;
    }
    return;
  }

  const list = path.join(episode, "renders", ".concat-" + process.pid + ".txt");
  const temp = final + "." + process.pid + ".tmp.mp4";
  await fs.writeFile(list, results.map(x => "file '" + x.output.replaceAll("\\", "/").replaceAll("'", "'\\''") + "'").join("\n") + "\n");
  state.master = { status: "running", signature: sig };
  await saveState(state.file, state);
  try {
    try {
      await run("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", temp], ROOT);
      await validateMp4(temp);
    } catch (e) {
      console.warn("[WARN] Stream-copy concat failed; normalizing: " + e.message);
      await fs.rm(temp, { force: true });
      await run("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", list, "-map", "0:v:0", "-map", "0:a?", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-r", "60", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", temp], ROOT);
      await validateMp4(temp);
    }
    await fs.rm(final, { force: true });
    await fs.rename(temp, final);
    state.master = { status: "completed", signature: sig, completedAt: new Date().toISOString() };
    await saveState(state.file, state);
    console.log("[OK] Master: " + path.relative(ROOT, final));
  } catch (e) {
    await fs.rm(temp, { force: true });
    state.master = { status: "failed", signature: sig, error: e.message };
    await saveState(state.file, state);
    throw e;
  } finally {
    await fs.rm(list, { force: true });
  }
}
export async function main(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.help) { console.log("Usage: node scripts/render-pipeline.mjs --episode episodes/<slug> [--quality draft|standard|high] [--workers 1] [--docker] [--force] [--skip-visual-review]"); return 0; }
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 22 || (major === 22 && minor < 19)) throw new Error(`Node.js >=22.19.0 required; found ${process.version}`);
  const input = resolveInsideRepo(opts.episode || opts.project);
  const episode = opts.episode ? input : (path.basename(path.dirname(input)) === "chapters" ? path.dirname(path.dirname(input)) : input);
  const projects = opts.episode ? await discoverProjects(episode) : [input];
  for (const p of projects) if (!(await exists(path.join(p, "index.html")))) throw new Error(`Missing index.html: ${p}`);
  const file = path.join(episode, ".docufilm", "render-cache.json");
  const state = await fs.readFile(file, "utf8").then(JSON.parse).catch(e => e.code === "ENOENT" ? { version: CACHE_VERSION, chapters: {} } : Promise.reject(e));
  if (state.version !== CACHE_VERSION || !state.chapters || typeof state.chapters !== "object") throw new Error("Render cache is invalid; remove .docufilm/render-cache.json to rebuild it.");
  state.file = file;
  const results = [], errors = [];
  for (const project of projects) {
    try { results.push(await renderOne(project, episode, state, opts)); }
    catch (e) { errors.push(e); console.error(`[FAIL] ${path.relative(ROOT, project)}: ${e.message}`); }
  }
  if (errors.length) { console.error(`${errors.length} chapter(s) failed. Rerun the same command to resume; completed chapters are cached.`); return 1; }
  if (opts.episode && opts.concat && results.length > 1) await concat(results, episode, state);
  console.log(`Completed: ${results.filter(x => !x.skipped).length} rendered, ${results.filter(x => x.skipped).length} reused.`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().then(code => { process.exitCode = code; }).catch(e => { console.error(`[ERROR] ${e.message}`); process.exitCode = 1; });
}
