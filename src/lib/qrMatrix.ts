const QRCodeCore = require('qrcode/lib/core/qrcode') as {
  create: (
    text: string,
    options?: { errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H' },
  ) => {
    modules: {
      size: number;
      data: Uint8Array;
    };
  };
};

export type QrMatrix = {
  size: number;
  data: Uint8Array;
};

export function createQrMatrix(value: string, errorLevel: 'L' | 'M' | 'Q' | 'H' = 'M'): QrMatrix {
  const qr = QRCodeCore.create(value, { errorCorrectionLevel: errorLevel });
  return {
    size: qr.modules.size,
    data: qr.modules.data,
  };
}

const QUIET_ZONE = 4;

/**
 * Rasterises a QR matrix to a PNG data URL. Used by the admin download button
 * on web; native platforms show the live SVG preview instead.
 */
export function qrPngDataUrl(value: string, scale = 10): string | null {
  if (typeof document === 'undefined') return null;
  const matrix = createQrMatrix(value);
  const total = matrix.size + QUIET_ZONE * 2;
  const canvas = document.createElement('canvas');
  canvas.width = total * scale;
  canvas.height = total * scale;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.fillStyle = '#FFFDF8';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#17271D';
  for (let row = 0; row < matrix.size; row += 1) {
    for (let column = 0; column < matrix.size; column += 1) {
      if (!matrix.data[row * matrix.size + column]) continue;
      context.fillRect(
        (column + QUIET_ZONE) * scale,
        (row + QUIET_ZONE) * scale,
        scale,
        scale,
      );
    }
  }
  return canvas.toDataURL('image/png');
}

export function downloadQrPng(value: string, filename: string) {
  if (typeof document === 'undefined') return false;
  const dataUrl = qrPngDataUrl(value);
  if (!dataUrl) return false;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export function qrSvg(value: string) {
  const matrix = createQrMatrix(value);
  const total = matrix.size + QUIET_ZONE * 2;
  let path = '';
  for (let row = 0; row < matrix.size; row += 1) {
    for (let column = 0; column < matrix.size; column += 1) {
      if (!matrix.data[row * matrix.size + column]) continue;
      path += `M${column + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#FFFFFF"/><path fill="#000000" d="${path}"/></svg>`;
}

export function downloadQrSvg(value: string, filename: string) {
  if (typeof document === 'undefined') return false;
  const svg = qrSvg(value);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.svg') ? filename : `${filename}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export { QUIET_ZONE };
