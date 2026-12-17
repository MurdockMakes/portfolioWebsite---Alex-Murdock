# Alex Murdock

A software portfolio and a small photo editor. Both run as static files with local fonts, plain JavaScript, and no build step.

## Open locally

Open [index.html](index.html) in a browser. Choose **Edit scene** to open [Pixel Studio](pixel-studio/index.html) with the photo behind the portfolio. The older `/professional/` and `/persona/` links still lead to the portfolio, as do the old view query strings. The page supports the `#profile`, `#work`, `#about`, `#skills`, and `#contact` anchors.

The introduction, résumé, project links, and contact details work without JavaScript. JavaScript adds screenshot dialogs, current-section highlighting, clipboard support, and image editing.

## Use Pixel Studio

1. Open, drop, or paste a JPG, PNG, or WebP. Files stay in the current tab. The editor accepts up to 25 MB and 50 megapixels.
2. Choose a palette. Summer keeps the colors bright, Sunset shifts them toward warm tones, Midnight favors blues, and Pocket uses four shades of green.
3. Pick the full image, a 12∶5 banner, or a square crop. A position control appears when a crop can move.
4. **Detail** sets the longest edge in pixels. Lower values make bigger blocks. **Dithering** blends adjacent shades in a repeating pattern. **Outlines** darkens the shadow side of an edge.
5. Choose **Compare** to reveal the source on the left. Drag the divider or focus it and use the arrow keys. The download always contains the edited image.
6. Export a PNG at 1× for the actual grid, or choose 2×, 4×, or 8× to enlarge each pixel without smoothing. **Reset** restores the controls. **Use sample** brings back the original landscape.

The image sampler uses Canvas. [renderer.js](pixel-studio/renderer.js) assigns a color ramp by hue, uses brightness to pick a shade, applies a 4×4 ordered dither and optional edge shading, and preserves transparency. There are no model calls or image uploads.

## Update the site

- Edit [index.html](index.html) for copy, links, and project details. Replace the résumé at `assets/Alex-Murdock-Resume.pdf` to keep the header link intact.
- [base.css](base.css) contains typography and shared controls. [styles.css](styles.css) and [studio.css](pixel-studio/studio.css) style the individual pages.
- To make a new header, start with a landscape photo and select **Banner**. Leave the main subject right of center so it clears the introduction. Use 336 px detail and export at 1×. Save a copy as `assets/valley.png` and update the scene description, location, and credits.
- The current header uses the sample and the default settings. Its PNG loads independently of the editor. [sample.js](pixel-studio/sample.js) contains a cropped JPEG as a data URL so Canvas can read the sample directly from disk.
- Run `node --test tests/renderer.test.js` with Node.js 22 to check cropping, transparency, palettes, outlines, and dithering. The site itself needs no Node installation.
- To put the editor in one portable file, run `node scripts/export-studio.cjs path/to/Pixel-Studio.html`. Choose a new filename in an existing folder. This copy includes both fonts, their licenses, the sample photo, and the controls.

## Credits

[Pioneer Valley South From Mt. Sugarloaf](https://commons.wikimedia.org/wiki/File:Pioneer_Valley_South_From_Mt._Sugarloaf.jpg) by BenFrantzDale, October 5, 2003. The sample was cropped and resized. The header and Pixel Studio preview use recolored, pixelated versions. The photo and those adaptations are available under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

The project dialogs use the example take from [Resolve Labs](https://resolvelabs.study/), the [ManaBinder binder screenshot](https://github.com/MurdockMakes/manaBinder/blob/main/docs/screenshots/binder.png), and the local editor. The small interface icons are SVG paths. No game artwork or AI-generated illustrations are used.

Jersey 10 and DM Sans are bundled under the SIL Open Font License. See [Jersey 10](assets/fonts/jersey-10-LICENSE.txt) and [DM Sans](assets/fonts/dm-sans-LICENSE.txt).
