import React from 'react';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';
import { colors } from '../theme';

export function NetGraphic({
  size = 120,
  color = colors.card,
  accent = colors.gold,
  opacity = 1,
}: {
  size?: number;
  color?: string;
  accent?: string;
  opacity?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" opacity={opacity}>
      <G fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path
          d="M77 71 L101 108"
          stroke={accent}
          strokeWidth={7}
          opacity={0.95}
        />
        <Path
          d="M94 101 L104 110"
          stroke={color}
          strokeWidth={8}
          opacity={0.9}
        />
        <Circle cx="58" cy="47" r="31" stroke={color} strokeWidth={4.5} />
        <Circle cx="58" cy="47" r="26" stroke={accent} strokeWidth={1.4} opacity={0.85} />
        <G stroke={color} strokeWidth={1.25} opacity={0.55}>
          <Line x1="58" y1="16" x2="58" y2="78" />
          <Line x1="31" y1="36" x2="85" y2="58" />
          <Line x1="31" y1="58" x2="85" y2="36" />
          <Line x1="38" y1="22" x2="78" y2="72" />
          <Line x1="78" y1="22" x2="38" y2="72" />
          <Circle cx="58" cy="47" r="15" />
        </G>
        <Path
          d="M32 34 Q42 18 60 16"
          stroke={color}
          strokeWidth={2}
          opacity={0.6}
        />
      </G>
    </Svg>
  );
}
