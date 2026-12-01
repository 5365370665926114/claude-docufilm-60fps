/**
 * Deterministic reusable motion helpers for Diplomata-style documentary scenes.
 * All motion is authored with GSAP fromTo so arbitrary-frame seeks are stable.
 */

function assertGsap(gsap) {
  if (!gsap || typeof gsap.fromTo !== "function") {
    throw new TypeError("A GSAP instance with fromTo() is required.");
  }
}

function assertElement(element, label = "element") {
  if (!element || typeof element !== "object") {
    throw new TypeError(`A valid ${label} is required.`);
  }
}

function positive(value, label) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${label} must be a positive finite number.`);
  }
}

export const DIPLOMATA_PALETTE = Object.freeze({
  navy: "#040916",
  cyan: "#46E1FF",
  blue: "#468CFF",
  white: "#EEF4FF",
  yellow: "#FFCE40",
  red: "#FF4854",
  muted: "#6E87AA",
  deepBlue: "#1C3054"
});

/** Draw an SVG path progressively using its actual geometry length. */
export function lineDraw(gsap, pathElement, {
  at = 0,
  duration = 0.8,
  ease = "power2.inOut",
  reverse = false
} = {}) {
  assertGsap(gsap);
  assertElement(pathElement, "SVG path");
  positive(duration, "duration");
  if (typeof pathElement.getTotalLength !== "function") {
    throw new TypeError("lineDraw requires an SVGPathElement with getTotalLength().");
  }
  const length = pathElement.getTotalLength();
  positive(length, "SVG path length");
  pathElement.setAttribute("stroke-dasharray", String(length));
  pathElement.setAttribute("stroke-dashoffset", String(reverse ? 0 : length));
  gsap.fromTo(
    pathElement,
    { strokeDashoffset: reverse ? 0 : length },
    { strokeDashoffset: reverse ? length : 0, duration, ease },
    at
  );
  return pathElement;
}

/** Reveal one element with explicit initial and final states. */
export function reveal(gsap, element, {
  at = 0,
  duration = 0.4,
  delay = 0,
  y = 14,
  scale = 0.985,
  ease = "power2.out"
} = {}) {
  assertGsap(gsap);
  assertElement(element);
  positive(duration, "duration");
  if (!Number.isFinite(at) || !Number.isFinite(delay) || !Number.isFinite(y) || !Number.isFinite(scale)) {
    throw new TypeError("Reveal timing and transform values must be finite.");
  }
  gsap.fromTo(
    element,
    { opacity: 0, y, scale, transformOrigin: "center center" },
    { opacity: 1, y: 0, scale: 1, duration, ease },
    at + delay
  );
  return element;
}

/**
 * Count only a verified numeric value. Use integer/decimal formatting supplied
 * by the episode; never create a fake statistic for visual decoration.
 */
export function animateCounter(gsap, element, {
  from = 0,
  to,
  at = 0,
  duration = 1.2,
  decimals = 0,
  formatter = null,
  ease = "power1.out"
} = {}) {
  assertGsap(gsap);
  assertElement(element, "counter text element");
  if (!Number.isFinite(from) || !Number.isFinite(to)) {
    throw new TypeError("Counter endpoints must be finite numbers.");
  }
  positive(duration, "duration");
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 6) {
    throw new RangeError("decimals must be an integer from 0 to 6.");
  }
  const format = typeof formatter === "function"
    ? formatter
    : (value) => new Intl.NumberFormat("pt-BR", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(value);
  const state = { value: from };
  element.textContent = format(from);
  gsap.fromTo(
    state,
    { value: from },
    {
      value: to,
      duration,
      ease,
      onUpdate: () => { element.textContent = format(state.value); }
    },
    at
  );
  return state;
}

/** Smooth deterministic camera move; the target element must not be transformed elsewhere. */
export function focusCamera(gsap, element, {
  at = 0,
  duration = 2,
  fromScale = 1,
  toScale = 1.035,
  fromX = 0,
  toX = 0,
  fromY = 0,
  toY = 0,
  ease = "power2.inOut"
} = {}) {
  assertGsap(gsap);
  assertElement(element, "camera target");
  positive(duration, "duration");
  for (const [key, value] of Object.entries({ fromScale, toScale, fromX, toX, fromY, toY, at })) {
    if (!Number.isFinite(value)) throw new TypeError(`${key} must be finite.`);
  }
  if (fromScale <= 0 || toScale <= 0) throw new RangeError("Camera scale must be greater than zero.");
  gsap.fromTo(
    element,
    { scale: fromScale, x: fromX, y: fromY, transformOrigin: "center center" },
    { scale: toScale, x: toX, y: toY, duration, ease },
    at
  );
  return element;
}

/** Stable xorshift PRNG. The same seed always returns the same points. */
export function seededPoints(seed, count, width, height, padding = 0) {
  if (!Number.isInteger(seed) || !Number.isInteger(count) || count < 0 || count > 5000) {
    throw new RangeError("seed must be an integer and count must be an integer from 0 to 5000.");
  }
  positive(width, "width");
  positive(height, "height");
  if (!Number.isFinite(padding) || padding < 0 || padding * 2 >= Math.min(width, height)) {
    throw new RangeError("padding must be non-negative and leave a drawable area.");
  }
  let state = seed >>> 0;
  if (state === 0) state = 0x6d2b79f5;
  const random = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    x: padding + random() * (width - padding * 2),
    y: padding + random() * (height - padding * 2)
  }));
}

/**
 * Animate supplied node elements and SVG connector paths.
 * Nodes and edges are supplied by the scene so geography/data stay explicit.
 */
export function nodeDiagram(gsap, {
  nodes = [],
  edges = [],
  at = 0,
  nodeDuration = 0.35,
  edgeDuration = 0.7,
  nodeStagger = 0.08,
  ease = "power2.out"
} = {}) {
  assertGsap(gsap);
  if (!Array.isArray(nodes) || !Array.isArray(edges)) {
    throw new TypeError("nodes and edges must be arrays.");
  }
  positive(nodeDuration, "nodeDuration");
  positive(edgeDuration, "edgeDuration");
  if (!Number.isFinite(nodeStagger) || nodeStagger < 0) {
    throw new RangeError("nodeStagger must be a non-negative finite number.");
  }
  edges.forEach((edge, index) => {
    const pathElement = edge?.element ?? edge;
    lineDraw(gsap, pathElement, {
      at: at + index * nodeStagger,
      duration: edge?.duration ?? edgeDuration,
      ease
    });
  });
  nodes.forEach((node, index) => {
    const element = node?.element ?? node;
    reveal(gsap, element, {
      at: at + index * nodeStagger,
      duration: node?.duration ?? nodeDuration,
      y: node?.y ?? 10,
      scale: node?.scale ?? 0.96,
      ease
    });
  });
  return { nodes: nodes.length, edges: edges.length };
}
