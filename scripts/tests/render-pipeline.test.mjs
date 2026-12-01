import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { parseArgs, discoverProjects, fingerprint, resolveInsideRepo, ROOT } from "../render-pipeline.mjs";

test("parses a cloud episode render with safe defaults and visual review enabled", () => {
  const args = parseArgs(["--episode", "episodes/demo", "--docker"]);
  assert.equal(args.episode, "episodes/demo");
  assert.equal(args.quality, "standard");
  assert.equal(args.workers, 1);
  assert.equal(args.docker, true);
  assert.equal(args.check, true);
  assert.equal(args.concat, true);
  assert.equal(args.visualReview, true);
});

test("visual review can be skipped only with an explicit flag", () => {
  const args = parseArgs(["--project", "project-template", "--skip-visual-review"]);
  assert.equal(args.visualReview, false);
});

test("rejects conflicting options and unsupported values", () => {
  assert.throws(() => parseArgs(["--episode", "episodes/demo", "--project", "project-template"]), /not both/);
  assert.throws(() => parseArgs(["--episode", "episodes/demo", "--quality", "delivery"]), /draft, standard or high/);
  assert.throws(() => parseArgs(["--project", "project-template", "--workers", "0"]), /integer from 1 to 8/);
});

test("discovers chapters in lexical order and skips folders without a project", async () => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "docufilm-chapters-"));
  try {
    for (const name of ["02-second", "01-first", "notes"]) await fs.mkdir(path.join(temp, "chapters", name), { recursive: true });
    await fs.writeFile(path.join(temp, "chapters", "02-second", "index.html"), "<html/>");
    await fs.writeFile(path.join(temp, "chapters", "01-first", "index.html"), "<html/>");
    const result = await discoverProjects(temp);
    assert.deepEqual(result.map(x => path.basename(x)), ["01-first", "02-second"]);
  } finally {
    await fs.rm(temp, { recursive: true, force: true });
  }
});

test("fingerprint changes with source but ignores render output and browser cache", async () => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "docufilm-fingerprint-"));
  const episode = path.join(temp, "episode");
  const chapter = path.join(episode, "chapters", "01");
  try {
    await fs.mkdir(chapter, { recursive: true });
    await fs.writeFile(path.join(chapter, "index.html"), "<h1>first</h1>");
    const options = { quality: "standard", workers: 1, docker: true, fps: 60 };
    const first = await fingerprint(chapter, episode, options);
    await fs.mkdir(path.join(chapter, "renders"), { recursive: true });
    await fs.writeFile(path.join(chapter, "renders", "old.mp4"), "generated-output");
    await fs.mkdir(path.join(chapter, ".hyperframes"), { recursive: true });
    await fs.writeFile(path.join(chapter, ".hyperframes", "cache.json"), "{}");
    assert.equal(await fingerprint(chapter, episode, options), first);
    await fs.writeFile(path.join(chapter, "index.html"), "<h1>changed</h1>");
    assert.notEqual(await fingerprint(chapter, episode, options), first);
  } finally {
    await fs.rm(temp, { recursive: true, force: true });
  }
});

test("derives repository root from the script file", () => {
  assert.ok(ROOT.endsWith("claude-docufilm-60fps") || ROOT.endsWith("docufilm-update"));
});

test("rejects workflow paths that escape the repository", () => {
  assert.equal(resolveInsideRepo("episodes/demo"), path.join(ROOT, "episodes", "demo"));
  assert.throws(() => resolveInsideRepo("../outside"), /inside the repository/);
});
