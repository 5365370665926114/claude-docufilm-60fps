import test from "node:test";
import assert from "node:assert/strict";
import {
  DIPLOMATA_PALETTE,
  lineDraw,
  reveal,
  animateCounter,
  focusCamera,
  seededPoints,
  nodeDiagram
} from "../../src/components/diplomata-motion.js";

function fakeGsap() {
  const calls = [];
  return {
    calls,
    fromTo(target, from, to, at) {
      calls.push({ target, from, to, at });
    }
  };
}

test("exports the approved Diplomata palette", () => {
  assert.equal(DIPLOMATA_PALETTE.navy, "#040916");
  assert.equal(DIPLOMATA_PALETTE.cyan, "#46E1FF");
  assert.equal(DIPLOMATA_PALETTE.yellow, "#FFCE40");
  assert.equal(DIPLOMATA_PALETTE.red, "#FF4854");
});

test("lineDraw uses measured path length and explicit states", () => {
  const gsap = fakeGsap();
  const attrs = {};
  const path = {
    getTotalLength: () => 250,
    setAttribute: (key, value) => { attrs[key] = value; }
  };
  lineDraw(gsap, path, { at: 1, duration: 0.5 });
  assert.equal(attrs["stroke-dasharray"], "250");
  assert.equal(attrs["stroke-dashoffset"], "250");
  assert.equal(gsap.calls[0].from.strokeDashoffset, 250);
  assert.equal(gsap.calls[0].to.strokeDashoffset, 0);
  assert.equal(gsap.calls[0].at, 1);
});

test("reveal and focusCamera use deterministic fromTo states", () => {
  const gsap = fakeGsap();
  const element = {};
  reveal(gsap, element, { at: 2, duration: 0.4 });
  focusCamera(gsap, element, { at: 3, duration: 2, toScale: 1.04, toX: -20 });
  assert.equal(gsap.calls.length, 2);
  assert.equal(gsap.calls[0].from.opacity, 0);
  assert.equal(gsap.calls[0].to.opacity, 1);
  assert.equal(gsap.calls[1].from.scale, 1);
  assert.equal(gsap.calls[1].to.scale, 1.04);
  assert.equal(gsap.calls[1].to.x, -20);
});

test("counter formats the initial value and updates from a GSAP state object", () => {
  const gsap = fakeGsap();
  const element = { textContent: "" };
  const state = animateCounter(gsap, element, { from: 0, to: 13, at: 1 });
  assert.equal(element.textContent, "0");
  const call = gsap.calls[0];
  assert.equal(call.from.value, 0);
  assert.equal(call.to.value, 13);
  call.to.onUpdate();
  assert.equal(element.textContent, "0");
  state.value = 13;
  call.to.onUpdate();
  assert.equal(element.textContent, "13");
});

test("seeded points are stable and remain inside padding", () => {
  const a = seededPoints(1234, 20, 1920, 1080, 60);
  const b = seededPoints(1234, 20, 1920, 1080, 60);
  assert.deepEqual(a, b);
  assert.ok(a.every(p => p.x >= 60 && p.x <= 1860 && p.y >= 60 && p.y <= 1020));
  assert.notDeepEqual(a, seededPoints(5678, 20, 1920, 1080, 60));
});

test("nodeDiagram animates connectors and nodes in a stable sequence", () => {
  const gsap = fakeGsap();
  const attrs1 = {}, attrs2 = {};
  const path1 = { getTotalLength: () => 100, setAttribute: (k,v) => attrs1[k]=v };
  const path2 = { getTotalLength: () => 150, setAttribute: (k,v) => attrs2[k]=v };
  const n1 = {}, n2 = {};
  const result = nodeDiagram(gsap, {
    nodes: [n1, n2],
    edges: [path1, path2],
    at: 0.5,
    nodeStagger: 0.1
  });
  assert.deepEqual(result, { nodes: 2, edges: 2 });
  assert.equal(gsap.calls.length, 4);
  assert.equal(gsap.calls[0].at, 0.5);
  assert.equal(gsap.calls[1].at, 0.6);
  assert.equal(gsap.calls[2].at, 0.5);
  assert.equal(gsap.calls[3].at, 0.6);
});

test("rejects invalid timing and unseeded procedural requests", () => {
  const gsap = fakeGsap();
  assert.throws(() => reveal(gsap, {}, { duration: 0 }), /duration/);
  assert.throws(() => focusCamera(gsap, {}, { toScale: 0 }), /greater than zero/);
  assert.throws(() => seededPoints(1, 6000, 1920, 1080), /0 to 5000/);
  assert.throws(() => lineDraw(gsap, {}, {}), /SVGPathElement/);
});
