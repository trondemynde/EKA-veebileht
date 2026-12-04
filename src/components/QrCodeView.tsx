import React, { useMemo } from 'react';
import Svg, { Rect } from 'react-native-svg';
import { createQrMatrix, QUIET_ZONE } from '../lib/qrMatrix';

export function QrCodeView({
  value,
  size = 180,
  title,
}: {
  value: string;
  size?: number;
  title?: string;
}) {
  const matrix = useMemo(() => createQrMatrix(value), [value]);
  const total = matrix.size + QUIET_ZONE * 2;
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${total} ${total}`}
      accessibilityRole="image"
      accessibilityLabel={title ?? 'QR code'}
    >
      <Rect x={0} y={0} width={total} height={total} fill="#FFFDF8" />
      {Array.from({ length: matrix.size * matrix.size }, (_, index) => {
        if (!matrix.data[index]) return null;
        const row = Math.floor(index / matrix.size);
        const column = index % matrix.size;
        return (
          <Rect
            key={index}
            x={column + QUIET_ZONE}
            y={row + QUIET_ZONE}
            width={1}
            height={1}
            fill="#17271D"
          />
        );
      })}
    </Svg>
  );
}
