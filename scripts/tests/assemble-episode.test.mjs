import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { collectChapterRenders } from "../assemble-episode.mjs";

test("collects all chapter renders in storyboard folder order", async () => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "docufilm-assembly-"));
  try {
    for (const name of ["02-context", "01-opening"]) {
      await fs.mkdir(path.join(temp, "chapters", name), { recursive: true });
      await fs.writeFile(path.join(temp, "chapters", name, "index.html"), "<html/>");
      await fs.mkdir(path.join(temp, "renders"), { recursive: true });
      await fs.writeFile(path.join(temp, "renders", name + ".mp4"), "placeholder");
    }
    const rows = await collectChapterRenders(temp);
    assert.deepEqual(rows.map(x => path.basename(x.file)), ["01-opening.mp4", "02-context.mp4"]);
  } finally {
    await fs.rm(temp, { recursive: true, force: true });
  }
});

test("fails clearly when any chapter artifact is missing", async () => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "docufilm-assembly-missing-"));
  try {
    const chapter = path.join(temp, "chapters", "01-opening");
    await fs.mkdir(chapter, { recursive: true });
    await fs.writeFile(path.join(chapter, "index.html"), "<html/>");
    await assert.rejects(collectChapterRenders(temp), /Missing rendered chapter/);
  } finally {
    await fs.rm(temp, { recursive: true, force: true });
  }
});

test("supports a single-project episode using renders/final.mp4", async () => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), "docufilm-assembly-single-"));
  try {
    await fs.writeFile(path.join(temp, "index.html"), "<html/>");
    await fs.mkdir(path.join(temp, "renders"), { recursive: true });
    await fs.writeFile(path.join(temp, "renders", "final.mp4"), "placeholder");
    const rows = await collectChapterRenders(temp);
    assert.equal(rows.length, 1);
    assert.equal(path.basename(rows[0].file), "final.mp4");
  } finally {
    await fs.rm(temp, { recursive: true, force: true });
  }
});
