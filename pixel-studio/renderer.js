// Each row is a ramp from shadow to highlight. Corresponding rows across
// palettes share thresholds, so a palette swap preserves edges and texture.
const PixelStudio = (() => {
  const palettes = {
    summer: [
      "191b3c 21315b 275393 4174bb 3894df 37b4f5 61d3ff 97eaff d6f6ff fffef2", // blue
      "191b3c 174060 176064 1b865b 3eae52 72ce44 a8df4d d8ef6f fbf89d fffef2", // green
      "241c41 533355 8a424b c15144 ed7244 fca954 ffc777 ffdea4 ffeccb fffef2", // warm
      "191b3c 383562 655098 9255af c266ba eb80b4 ff9fbb ffc1cf ffe3d8 fffef2", // violet
      "191b3c 25345e 305077 577bac 8bb1da b1d4f8 dcf2ff ffffee fffde9 fffef2", // gray
    ],
    sunset: [
      "1f163d 382454 553a83 7d56aa a771be dc85b3 ff9585 ffb678 ffd89f fff3c7",
      "1f163d 37295d 4e3866 875166 b05a5e d67353 ed974b fbbb59 ffda88 fff3c7",
      "281638 572045 8b3654 bd4544 e6693b ff9052 ffaf6d ffd293 ffe4b9 fff3c7",
      "1f163d 482159 723178 9a438e ca5199 f26a98 ff89a0 ffb4ad ffdeb0 fff3c7",
      "1f163d 3b2960 614079 97619e c579af ec8f9c ffb784 ffd493 ffe7a9 fff3c7",
    ],
    midnight: [
      "10102b 1c1844 29215b 34307c 414ba3 505ec3 6278dc 7eabf3 a3dbfc dcfffc",
      "0c112c 101d42 142e53 164868 1c647a 288891 41adaa 63daca 98fce0 dcfffc",
      "16102d 312450 553372 804584 bc5885 ea8887 ffb282 ffdb8f fff2b0 fffde1",
      "10102b 251644 472063 613482 8642a9 b569c6 da85d4 fda5cf ffbad3 ffe1da",
      "10102b 191941 252653 344879 466299 5d82b7 80ade1 9ad7f7 b6ecfd dcfffc",
    ],
    pocket: ["172c36 315246 7ea454 cfee83"],
  };

  const ramps = Object.fromEntries(Object.entries(palettes).map(([name, rows]) => [
    name, rows.map(row => row.split(" ").map(hex => parseInt(hex, 16))),
  ]));

  // Ordered dithering keeps patterns fixed to the pixel grid.
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const clamp = (n, high = 1) => Math.max(0, Math.min(n, high));

  function band(r, g, b) {
    const range = Math.max(r, g, b) - Math.min(r, g, b);
    if (range < 4 + Math.max(r, g, b) * 0.16) return 4;
    if (g >= b && g >= r - 2) return 1;
    if (r >= g && g >= b) return 2;
    if (r > g && r > b * 0.72) return 3;
    return 0;
  }

  // Operates in-place on a downsampled ImageData. The input is never uploaded.
  function render({ data, width, height }, { palette, dither, ink, light }) {
    const tones = ramps[palette];
    const luma = new Float32Array(width * height);
    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      luma[p] = (0.25 * data[i] + 0.62 * data[i + 1] + 0.13 * data[i + 2]) / 255;
    }

    for (let y = 0, p = 0; y < height; y++) {
      for (let x = 0; x < width; x++, p++) {
        const i = p * 4;
        if (data[i + 3] === 0) continue;
        const row = band(data[i], data[i + 1], data[i + 2]);
        const ramp = tones[row] || tones[0];
        const value = luma[p];
        // Ink only the darker side of a contrast boundary, one pixel wide.
        const edge = Math.max(
          x ? luma[p - 1] : value,
          y ? luma[p - width] : value,
          x + 1 < width ? luma[p + 1] : value,
          y + 1 < height ? luma[p + width] : value,
        ) - value;
        const threshold = bayer[(y % 4) * 4 + (x % 4)] - 7.5;
        const grain = threshold * dither / 1600;
        const line = clamp((edge - 0.06) * 4) * ink / 100;
        // Lift detail in dark foliage without blowing out skin or the sky.
        const level = row === 1 && tones.length > 1
          ? 1 - Math.pow(1 - value, 2.5)
          : value;
        const shade = clamp(level * (1 + light / 100) - line * 0.34);
        const color = ramp[Math.round(clamp(shade * (ramp.length - 1) + grain, ramp.length - 1))];
        data[i] = color >> 16;
        data[i + 1] = (color >> 8) & 255;
        data[i + 2] = color & 255;
      }
    }
  }

  function dimensions(width, height, longest) {
    const scale = longest / Math.max(width, height);
    return {
      width: Math.max(1, Math.round(width * scale)),
      height: Math.max(1, Math.round(height * scale)),
    };
  }

  function crop(width, height, frame, position) {
    const ratio = frame === "banner" ? 12 / 5 : frame === "square" ? 1 : width / height;
    const w = Math.min(width, height * ratio);
    const h = Math.min(height, width / ratio);
    return { x: (width - w) * position, y: (height - h) * position, w, h };
  }

  return { render, dimensions, crop };
})();

if (typeof module !== "undefined") module.exports = PixelStudio;
