/** Part of the picture to use, as fractions of its full size. */
export type Crop = { x: number; y: number; w: number; h: number };

type PullOptions = {
  /** Fixed crop. Without it the picture fills the canvas from the top, like `object-fit: cover`. */
  crop?: Crop;
  /** Width of one strip in CSS pixels. */
  strip: number;
  /** How far down the picture settles. Below that it stays pulled out into lines. */
  settle?: number;
  seed?: number;
  /** Strips settle from left to right instead of in a loose wave. */
  sweep?: boolean;
};

/** How far apart the first and the last strip are, as a share of the whole movement. */
const SPREAD = 0.45;
const SWEEP_SPREAD = 1.6;
/** How much of a sweeping strip's delay comes from its place. The rest is unevenness. */
const SWEEP_ORDER = 0.86;

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** The part of a picture that `object-fit: cover` with `object-position: top` would show. */
function cover(box: number, picture: number): Crop {
  const share = box / picture;
  return share < 1
    ? { x: (1 - share) / 2, y: 0, w: share, h: 1 }
    : { x: 0, y: 0, w: 1, h: 1 / share };
}

/** 0 to 1 per strip: a slow wave with a little unevenness, so neighbours move almost together. */
function lateness(count: number, seed: number): number[] {
  return Array.from({ length: count }, (_, i) => {
    const wave = Math.sin(i * 0.23 + seed) + Math.sin(i * 0.09 + seed * 2.1);
    const grain = Math.sin((i + 1) * 91.7 + seed * 47.3) * 0.5;
    return clamp((wave + grain) / 5 + 0.5);
  });
}

/** The same unevenness, but mostly in order from left to right. */
const inOrder = (late: number[]) =>
  late.map((delay, i) => (i / (late.length - 1)) * SWEEP_ORDER + delay * (1 - SWEEP_ORDER));

/** One pixel wide, clear at the top and solid at the bottom. Stretched over a strip to fade its line. */
function fadeStrip(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const fade = ctx.createLinearGradient(0, 0, 0, 256);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(1, "black");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 1, 256);
  }
  return canvas;
}

let sharedFade: HTMLCanvasElement | undefined;
let sharedProbe: CanvasRenderingContext2D | null | undefined;

/** Whether nothing was drawn. A browser may skip a picture it has not unpacked yet, without an error. */
function isBlank(canvas: HTMLCanvasElement): boolean {
  if (sharedProbe === undefined) {
    const probe = document.createElement("canvas");
    probe.width = probe.height = 4;
    sharedProbe = probe.getContext("2d", { willReadFrequently: true });
  }
  if (!sharedProbe) return true;
  sharedProbe.clearRect(0, 0, 4, 4);
  sharedProbe.drawImage(canvas, 0, 0, 4, 4);
  return sharedProbe.getImageData(0, 0, 4, 4).data.every((value) => value === 0);
}

/**
 * Draws a picture as if it were being pulled down into place. Each strip shows
 * the real picture down to its own line, and below that line the last row of
 * pixels stretched to the bottom.
 */
export class Pull {
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly raster = document.createElement("canvas");
  private loose: number[] = [];
  private swept: number[] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly image: HTMLImageElement,
    private readonly options: PullOptions,
  ) {
    this.ctx = canvas.getContext("2d");
  }

  /**
   * Redraws the source at the size it is shown. Call after the picture or the box changes.
   * False means there is nothing to pull, so the picture itself has to be shown.
   */
  measure(): boolean {
    const { canvas, image, raster, options } = this;
    const { naturalWidth: iw, naturalHeight: ih } = image;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!this.ctx || !iw || !width || !height) return false;

    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = raster.width = Math.round(width * scale);
    canvas.height = raster.height = Math.round(height * scale);

    const { x, y, w, h } = options.crop ?? cover(width / height, iw / ih);
    // Place the whole picture so that only the crop lands on the canvas. Cutting from the
    // source instead goes wrong with `srcset`, where naturalWidth is not the file's width.
    const fullWidth = raster.width / w;
    const fullHeight = raster.height / h;
    raster
      .getContext("2d")
      ?.drawImage(image, -x * fullWidth, -y * fullHeight, fullWidth, fullHeight);
    if (isBlank(raster)) return false;
    this.loose = lateness(Math.max(8, Math.round(width / options.strip)), options.seed ?? 1);
    this.swept = inOrder(this.loose);
    return true;
  }

  /** 0 is all lines, 1 is settled. `dip` lets a settled picture go again for a moment, all over at once. */
  draw(progress: number, dip = 0): void {
    const { canvas, ctx, raster, options } = this;
    const sweeping = options.sweep && dip === 0;
    const late = sweeping ? this.swept : this.loose;
    const spread = sweeping ? SWEEP_SPREAD : SPREAD;
    const shown = progress * (1 - dip);
    if (!ctx || late.length === 0) return;
    const { width, height } = canvas;
    const settle = options.settle ?? 1;
    const lines: number[] = [];

    ctx.clearRect(0, 0, width, height);
    late.forEach((delay, i) => {
      const left = Math.round((i * width) / late.length);
      const w = Math.round(((i + 1) * width) / late.length) - left;
      const reach = clamp(shown * (1 + spread) - delay * spread);
      // A picture that never settles fully keeps an uneven lower edge.
      const line = Math.round(reach * (settle < 1 ? settle - delay * 0.12 : 1) * height);
      lines.push(line);
      if (line > 0) ctx.drawImage(raster, left, 0, w, line, left, 0, w, line);
      if (line < height) {
        ctx.drawImage(raster, left, Math.min(line, height - 1), w, 1, left, line, w, height - line);
      }
    });

    const first = Math.min(...lines);
    if (first >= height) return;
    if (options.sweep) {
      // The left side is finished first, so only what is still a line may fade.
      sharedFade ??= fadeStrip();
      ctx.globalCompositeOperation = "destination-out";
      for (let i = 0; i < lines.length; i++) {
        const left = Math.round((i * width) / lines.length);
        const w = Math.round(((i + 1) * width) / lines.length) - left;
        const line = lines[i];
        if (line < height) ctx.drawImage(sharedFade, 0, 0, 1, 256, left, line, w, height - line);
      }
      ctx.globalCompositeOperation = "source-over";
      return;
    }
    const fade = ctx.createLinearGradient(0, first, 0, height);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(1, "black");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = fade;
    ctx.fillRect(0, first, width, height - first);
    ctx.globalCompositeOperation = "source-over";
  }
}
