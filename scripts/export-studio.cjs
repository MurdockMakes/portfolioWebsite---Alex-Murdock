// Bundle a portable offline copy, with no dependencies beyond Node.
const fs = require("node:fs");
const path = require("node:path");
const read = file => fs.readFileSync(path.join(__dirname, "..", file));
const text = file => read(file).toString("utf8");
const data = (file, mime) => "data:" + mime + ";base64," + read(file).toString("base64");

const css = text("base.css").replace(/url\('(assets\/fonts\/[^']+)'\)/g,
  (_, font) => "url('" + data(font, "font/woff2") + "')");
const licenses = ["jersey-10", "dm-sans"].map(name =>
  text("assets/fonts/" + name + "-LICENSE.txt"));
const scripts = ["sample.js", "renderer.js", "studio.js"].map(name =>
  "<script>\n" + text("pixel-studio/" + name) + "\n</script>").join("\n");

const portable = text("pixel-studio/index.html")
  .replace(/<link rel="icon"[^>]*>/, '<link rel="icon" href="' + data("assets/heart.svg", "image/svg+xml") + '">')
  .replace(/<link rel="stylesheet"[^>]*>/g, "")
  .replace(/<script src="[^"]+" defer><\/script>/g, "")
  .replace("</head>", () => "<style>\n" + css + text("pixel-studio/studio.css") + "\n</style>\n</head>")
  .replace(/<header[\s\S]*?<\/header>/, "")
  .replace("</body>", () => '<script type="text/plain" id="font-licenses">\n' +
    licenses.join("\n") + "\n</script>\n" + scripts + "\n</body>");

const target = process.argv[2] || "Pixel-Studio.html";
fs.writeFileSync(target, portable, { flag: "wx" });
console.log("Saved", path.resolve(target));
