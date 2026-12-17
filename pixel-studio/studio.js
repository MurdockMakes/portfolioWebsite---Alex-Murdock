"use strict";

const byId = id => document.getElementById(id);
const form = byId("settings");
const art = byId("art");
const original = byId("original");
const context = art.getContext("2d", { willReadFrequently: true });
const save = byId("save");
const compare = byId("compare");
const scale = byId("scale");
const split = byId("split");
const frame = byId("frame");
let source;
let sourceName;
let grid;
let nextFrame;
let request = 0;

function preview() {
  if (!source) return;
  const options = { palette: form.elements.palette.value };
  for (const key of ["detail", "light", "ink", "dither"]) {
    options[key] = byId(key).valueAsNumber;
    byId(key + "-value").value = options[key] + (key === "detail" ? " px" : "%");
  }

  const position = byId("position").valueAsNumber;
  const crop = PixelStudio.crop(source.naturalWidth, source.naturalHeight, frame.value, position / 100);
  const { width, height } = PixelStudio.dimensions(crop.w, crop.h, options.detail);
  const horizontal = source.naturalWidth - crop.w > 0.5;
  byId("position-control").hidden = !horizontal && source.naturalHeight - crop.h <= 0.5;
  byId("position-value").value = position + "%";
  document.querySelector('label[for="position"]').textContent = horizontal ? "Horizontal crop" : "Vertical crop";
  byId("picture").style.setProperty("--ratio", crop.w / crop.h);
  original.style.objectPosition = position + "% " + position + "%";

  // Cache the original pixel grid across palette, lighting and texture changes.
  if (!grid || grid.width !== width || grid.height !== height) {
    art.width = width;
    art.height = height;
    context.imageSmoothingQuality = "high";
    context.drawImage(source, crop.x, crop.y, crop.w, crop.h, 0, 0, width, height);
    grid = context.getImageData(0, 0, width, height);
  }
  const pixels = new ImageData(grid.data.slice(), width, height);
  PixelStudio.render(pixels, options);
  context.putImageData(pixels, 0, 0);
  byId("info").textContent = width + " × " + height + " px";
  for (const option of scale.options) {
    option.textContent = option.value + "×  ·  " + width * option.value + " × " + height * option.value;
  }
}

function schedule() {
  cancelAnimationFrame(nextFrame);
  nextFrame = requestAnimationFrame(preview);
}

function message(text = "") {
  byId("error").hidden = !text;
  byId("error").textContent = text;
}

function showOriginal(active) {
  original.hidden = !active;
  byId("wipe").hidden = !active;
  compare.setAttribute("aria-pressed", String(active));
  byId("hint").textContent = active ? "Original on the left · Drag to compare" : "Drop or paste a JPG, PNG or WebP";
  split.value = 50;
  byId("picture").style.setProperty("--split", "50%");
}

async function loadImage(file) {
  const id = ++request;
  message();
  if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    message("Choose a JPG, PNG or WebP image.");
    return;
  }
  if (file && file.size > 25 * 1024 * 1024) {
    message("Choose an image smaller than 25 MB.");
    return;
  }
  const url = file ? URL.createObjectURL(file) : valleyPhoto;
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
    if (id !== request) return;
    if (image.naturalWidth * image.naturalHeight > 50000000) {
      message("Choose a smaller image (up to 50 megapixels).");
      return;
    }
    if (source?.src.startsWith("blob:")) URL.revokeObjectURL(source.src);
    source = image;
    sourceName = file ? file.name.replace(/\.[^.]+$/, "") : "Pioneer Valley";
    original.src = url;
    byId("filename").textContent = sourceName;
    byId("credit").hidden = Boolean(file);
    byId("example").hidden = !file;
    byId("status").textContent = "Loaded " + sourceName;
    grid = null;
    showOriginal(false);
    preview();
    save.disabled = false;
  } catch {
    if (id === request) message("Couldn’t read that image. Try a different JPG, PNG or WebP.");
  } finally {
    if (file && source !== image) URL.revokeObjectURL(url);
  }
}

function download() {
  // Integer scaling with nearest-neighbor sampling preserves sharp pixels.
  preview();
  const canvas = document.createElement("canvas");
  canvas.width = art.width * scale.value;
  canvas.height = art.height * scale.value;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(art, 0, 0, canvas.width, canvas.height);
  const filename = sourceName + "-" + form.elements.palette.value + ".png";
  save.disabled = true;
  canvas.toBlob(blob => {
    save.disabled = false;
    if (!blob) return message("Couldn’t save the PNG. Try a smaller export size.");
    const link = document.createElement("a");
    link.download = filename;
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    byId("status").textContent = "Exported " + filename;
  }, "image/png");
}

frame.addEventListener("input", () => {
  byId("position").value = 50;
  grid = null;
  schedule();
});
form.addEventListener("input", event => {
  if (event.target === byId("position")) grid = null;
  schedule();
});
form.addEventListener("reset", () => {
  grid = null;
  showOriginal(false);
  message();
  schedule();
});
compare.addEventListener("click", () => showOriginal(original.hidden));
split.addEventListener("input", () => {
  byId("picture").style.setProperty("--split", split.value + "%");
});
byId("open").addEventListener("click", () => byId("file").click());
byId("file").addEventListener("change", event => {
  if (event.target.files.length) loadImage(event.target.files[0]);
  event.target.value = "";
});
byId("example").addEventListener("click", () => loadImage());
save.addEventListener("click", download);
document.addEventListener("paste", event => {
  if (event.clipboardData.files.length) loadImage(event.clipboardData.files[0]);
});
document.addEventListener("dragover", event => {
  if (!event.dataTransfer.types.includes("Files")) return;
  event.preventDefault();
  document.body.classList.add("dragging");
});
document.addEventListener("dragleave", event => {
  if (!event.relatedTarget) document.body.classList.remove("dragging");
});
document.addEventListener("drop", event => {
  event.preventDefault();
  document.body.classList.remove("dragging");
  if (event.dataTransfer.files.length) loadImage(event.dataTransfer.files[0]);
});

loadImage();
