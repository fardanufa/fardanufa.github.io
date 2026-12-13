export const glyphs = " .,:;irsXA253hMHGS#9B&@";
export const bayer = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// The 12 × 10 sheet stores one brightness sample per glyph, with blue removed on the gold wheel.
const framesAcross = 12;
const framesDown = 10;
const density = " .,:;!i1tfLCG08@#";

export function preparePortrait(image: HTMLImageElement) {
  const grid = document.createElement("canvas");
  const sampler = grid.getContext("2d", { willReadFrequently: true })!;
  let samples: Uint8ClampedArray;

  return (ctx: CanvasRenderingContext2D, size: number, time: number, reveal: number,
    light: boolean, xOffset: number, yOffset: number, glint: number) => {
    const width = size * 614 / 820;
    const cols = Math.min(160, Math.max(96, Math.round(width / 2.65)));
    const rows = Math.round(cols * 132 / 160);
    if (!samples || grid.width !== cols * framesAcross) {
      grid.width = cols * framesAcross;
      grid.height = rows * framesDown;
      sampler.imageSmoothingQuality = "high";
      sampler.drawImage(image, 0, 0, grid.width, grid.height);
      samples = sampler.getImageData(0, 0, grid.width, grid.height).data;
    }

    const frame = Math.min(framesAcross * framesDown - 1, Math.floor(time / 0.03));
    const start = Math.floor(frame / framesAcross) * rows * grid.width + frame % framesAcross * cols;
    const gold = light
      ? `color-mix(in srgb, #896000, #ac7800 ${glint * 100}%)`
      : `color-mix(in srgb, #edba59, #fff6cd ${glint * 100}%)`;
    const colors = light ? ["#8b8882", "#4b4943", "#111110", gold] : ["#77746e", "#b8b6b0", "#efeee9", gold];
    ctx.save();
    ctx.translate((size - width) / 2 + xOffset, yOffset);
    ctx.font = '10px "DM Mono", monospace';
    ctx.textAlign = "left";
    ctx.fontKerning = "none";
    ctx.scale(width / (cols * ctx.measureText("M").width), size / (rows * 10));
    // Batch by row and color so the visible canvas only ever receives text.
    for (let y = 0; y < rows; y++) {
      const lines = ["", "", "", ""];
      const edge = smooth((rows - y) / (rows * 0.19)) * smooth((y + 1) / (rows * 0.035));
      for (let x = 0; x < cols; x++) {
        const i = (start + y * grid.width + x) * 4;
        const value = samples[i];
        const isGold = value - samples[i + 2] > 28;
        if (value < 12) continue;
        const dither = (bayer[y % 4][x % 4] + 0.5) / 16;
        const strip = Math.sin(Math.floor(x / 5) * 97) * 0.06;
        const distance = Math.abs(x / cols - 0.5) * 0.46 + Math.abs(y / rows - 0.24) * 0.42;
        const fade = smooth((reveal - distance - strip - dither * 0.11) / 0.25);
        const side = smooth(Math.min(x, cols - x) / (cols * 0.14));
        const intensity = light && !isGold ? 1.12 - value / 240 : value / 240;
        const level = smooth(intensity / 0.94) * edge * side * fade;
        const index = Math.floor(level * (density.length - 1) + dither);
        if (!index) continue;
        const tone = isGold ? 3 : index < 6 ? 0 : index < 11 ? 1 : 2;
        lines[tone] = lines[tone].padEnd(x) + density[index];
      }
      for (let tone = 0; tone < lines.length; tone++) {
        if (!lines[tone]) continue;
        ctx.fillStyle = colors[tone];
        ctx.fillText(lines[tone], 0, y * 10 + 5);
      }
    }
    ctx.restore();
  };
}
