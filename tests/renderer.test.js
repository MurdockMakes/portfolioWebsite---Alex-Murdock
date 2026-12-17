const { test } = require("node:test");
const assert = require("node:assert/strict");
const { render, dimensions, crop } = require("../pixel-studio/renderer.js");

test("the longest edge follows the detail control even for a very thin image", () => {
  assert.deepEqual(dimensions(1440, 600, 336), { width: 336, height: 140 });
  assert.deepEqual(dimensions(600, 800, 336), { width: 252, height: 336 });
  assert.deepEqual(dimensions(1, 5000, 64), { width: 1, height: 64 });
});

test("banner and square frames can reach both ends of the original photo", () => {
  assert.deepEqual(crop(1200, 900, "banner", 0), { x: 0, y: 0, w: 1200, h: 500 });
  assert.deepEqual(crop(1200, 900, "banner", 1), { x: 0, y: 400, w: 1200, h: 500 });
  assert.deepEqual(crop(1200, 500, "square", 0.5), { x: 350, y: 0, w: 500, h: 500 });
  assert.deepEqual(crop(1200, 500, "full", 0.5), { x: 0, y: 0, w: 1200, h: 500 });
});

const settings = { palette: "summer", ink: 32, light: 10, dither: 28 };
function convert(values, overrides = {}) {
  const data = new Uint8ClampedArray(values);
  render({ data, width: values.length / 4, height: 1 }, { ...settings, ...overrides });
  return data;
}

test("all palettes preserve alpha, including fully transparent pixels", () => {
  const input = [11, 22, 33, 0, 150, 123, 14, 108, 75, 40, 35, 255];
  for (const palette of ["summer", "sunset", "midnight", "pocket"]) {
    const result = convert(input, { palette });
    assert.deepEqual([...result.slice(0, 4)], input.slice(0, 4));
    assert.equal(result[7], 108);
    assert.equal(result[11], 255);
  }
});

test("the four-color palette quantizes a grayscale ramp to four solid colors", () => {
  const ramp = Array.from({ length: 256 }, (_, n) => [n, n, n, 255]).flat();
  const pocket = convert(ramp, { palette: "pocket" });
  assert.equal(new Set(new Uint32Array(pocket.buffer)).size, 4);
});

test("ink affects the darker side of a boundary and leaves highlights intact", () => {
  const input = [100, 100, 100, 255, 255, 255, 255, 255];
  const plain = convert(input, { ink: 0 });
  const inked = convert(input, { ink: 100 });
  assert.ok(inked[0] < plain[0]);
  assert.deepEqual(inked.slice(4), plain.slice(4));
});

test("dithered colors are deterministic and the zero setting leaves a flat field", () => {
  const pixels = Array(16).fill([125, 125, 125, 255]).flat();
  const plain = convert(pixels, { dither: 0 });
  const textured = convert(pixels, { dither: 100 });
  assert.equal(new Set(new Uint32Array(plain.buffer)).size, 1);
  assert.equal(new Set(new Uint32Array(textured.buffer)).size, 2);
  assert.deepEqual(textured, convert(pixels, { dither: 100 }));
});
