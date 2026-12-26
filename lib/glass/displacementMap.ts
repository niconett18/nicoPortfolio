/**
 * Builds the displacement map for a rounded glass slab of a given size.
 * Red carries the horizontal offset and green the vertical one; 128 is "no
 * bend". Only the bevel bends light, so whatever sits in the middle stays sharp.
 */
export function buildDisplacementMap(
  width: number,
  height: number,
  radius: number,
  bevel: number,
): string | null {
  const w = Math.max(2, Math.round(width));
  const h = Math.max(2, Math.round(height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const image = ctx.createImageData(w, h);
  const r = Math.min(radius, w / 2, h / 2);
  const halfW = w / 2 - r;
  const halfH = h / 2 - r;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w / 2;
      const py = y + 0.5 - h / 2;
      const qx = Math.abs(px) - halfW;
      const qy = Math.abs(py) - halfH;
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const corner = Math.hypot(ox, oy);
      const distance = r - corner - Math.min(Math.max(qx, qy), 0);

      let nx = 0;
      let ny = 0;
      if (corner > 0) {
        nx = (ox / corner) * Math.sign(px);
        ny = (oy / corner) * Math.sign(py);
      } else if (qx > qy) {
        nx = Math.sign(px);
      } else {
        ny = Math.sign(py);
      }

      const t = 1 - Math.min(Math.max(distance / bevel, 0), 1);
      const bend = t * t * t;
      const i = (y * w + x) * 4;
      image.data[i] = 128 - nx * bend * 127;
      image.data[i + 1] = 128 - ny * bend * 127;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}

/**
 * Chromium is the only engine that runs SVG filters inside `backdrop-filter`.
 * Safari and Firefox parse the value but render nothing, so this cannot be
 * feature-detected with CSS.supports; they get the frosted fallback instead.
 */
export function supportsRefraction(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /\bChrome\/\d+/.test(ua) && !/\b(Firefox|FxiOS|CriOS)\b/.test(ua);
}
