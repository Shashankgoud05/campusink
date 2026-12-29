import QRCode from 'qrcode';

/**
 * Draws an authentic QR code pattern onto an HTML canvas using the `qrcode` library.
 * Used for both DOM previews and live Three.js screen CanvasTextures.
 */
export function drawQrToCanvas(
  canvas: HTMLCanvasElement,
  value: string,
  options?: { fg?: string; bg?: string; accent?: string }
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const fg = options?.fg ?? '#070E2E';
  const bg = options?.bg ?? '#FFFFFF';
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  try {
    const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const quiet = 3;
    const cell = w / (count + quiet * 2);

    ctx.fillStyle = fg;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.modules.get(r, c)) {
          ctx.fillRect(
            (c + quiet) * cell,
            (r + quiet) * cell,
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }

    if (options?.accent) {
      ctx.strokeStyle = options.accent;
      ctx.lineWidth = Math.max(2, cell * 0.65);
      const finderSize = 7 * cell;
      const offsets = [
        [quiet * cell, quiet * cell],
        [(count - 7 + quiet) * cell, quiet * cell],
        [quiet * cell, (count - 7 + quiet) * cell],
      ];
      for (const [ox, oy] of offsets) {
        ctx.strokeRect(ox, oy, finderSize, finderSize);
      }
    }
  } catch {
    // Deterministic fallback grid if QR encoding throws
    const cells = 19;
    const cell = w / (cells + 4);
    ctx.fillStyle = fg;
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const hash = Math.sin(r * 12.9898 + c * 78.233 + value.length) * 43758.5453;
        if (hash - Math.floor(hash) > 0.45) {
          ctx.fillRect((c + 2) * cell, (r + 2) * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  }
}
