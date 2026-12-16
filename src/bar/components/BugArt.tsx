import React from 'react';
import Svg, {
  Circle,
  Ellipse,
  G,
  Path,
  Polygon,
  Rect,
} from 'react-native-svg';
import { SpeciesArt } from '../../components/SpeciesArt';
import { SpeciesVisual } from '../../components/SpeciesVisual';
import { useSpeciesCatalog } from '../../lib/speciesCatalog';
import { localizeBug } from '../i18n';
import { useGameT } from '../useGameT';
import { BUG_BY_ID, isVipBugId } from '../game/data';
import type { BugId, CommonBugId } from '../game/types';

const INK = '#3A2B1F';

function Shadow({ rx = 52, cy = 178 }: { rx?: number; cy?: number }) {
  return <Ellipse cx={100} cy={cy} rx={rx} ry={9} fill={INK} opacity={0.12} />;
}

function Ladybug() {
  return (
    <>
      <G stroke={INK} strokeWidth={5} strokeLinecap="round">
        <Path d="M66 100 C48 92 38 82 30 66" fill="none" />
        <Path d="M62 124 C42 126 30 136 22 148" fill="none" />
        <Path d="M68 148 C52 158 44 168 40 182" fill="none" />
        <Path d="M134 100 C152 92 162 82 170 66" fill="none" />
        <Path d="M138 124 C158 126 170 136 178 148" fill="none" />
        <Path d="M132 148 C148 158 156 168 160 182" fill="none" />
      </G>
      <Path d="M82 62 C76 46 64 36 52 30" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M118 62 C124 46 136 36 148 30" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Circle cx="50" cy="29" r="4" fill={INK} />
      <Circle cx="150" cy="29" r="4" fill={INK} />
      <Ellipse cx="100" cy="117" rx="56" ry="60" fill="#E2684D" stroke={INK} strokeWidth={5} />
      <Path d="M100 61 L100 175" stroke={INK} strokeWidth={4} />
      <Circle cx="100" cy="62" r="25" fill={INK} />
      <Circle cx="91" cy="57" r="4" fill={colorsEye} />
      <Circle cx="109" cy="57" r="4" fill={colorsEye} />
      <Circle cx="72" cy="102" r="9" fill={INK} />
      <Circle cx="129" cy="100" r="8" fill={INK} />
      <Circle cx="79" cy="139" r="8" fill={INK} />
      <Circle cx="126" cy="143" r="10" fill={INK} />
      <Circle cx="103" cy="155" r="7" fill={INK} />
      <Path d="M53 118 C59 90 73 79 85 74" stroke="#FFB09A" strokeWidth={6} opacity={0.45} fill="none" strokeLinecap="round" />
    </>
  );
}

const colorsEye = '#FFFCF4';

function Monarch() {
  return (
    <>
      <G stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round">
        <Path d="M88 68 C76 48 64 36 48 28" />
        <Path d="M112 68 C124 48 136 36 152 28" />
      </G>
      <Circle cx="46" cy="27" r="3.5" fill={INK} />
      <Circle cx="154" cy="27" r="3.5" fill={INK} />
      <Path
        d="M96 100 C76 72 43 48 25 66 C10 81 22 119 50 130 C69 138 85 126 96 114 Z"
        fill="#D9782A"
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <Path
        d="M104 100 C124 72 157 48 175 66 C190 81 178 119 150 130 C131 138 115 126 104 114 Z"
        fill="#D9782A"
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <Path
        d="M95 118 C78 130 55 145 54 164 C54 181 80 180 94 160 C102 148 100 130 95 118 Z"
        fill="#E89342"
        stroke={INK}
        strokeWidth={4}
      />
      <Path
        d="M105 118 C122 130 145 145 146 164 C146 181 120 180 106 160 C98 148 100 130 105 118 Z"
        fill="#E89342"
        stroke={INK}
        strokeWidth={4}
      />
      <G stroke={INK} strokeWidth={2.4} fill="none">
        <Path d="M84 94 C70 82 53 74 36 72" />
        <Path d="M82 106 C64 98 47 94 31 96" />
        <Path d="M82 116 C65 115 51 120 41 129" />
        <Path d="M116 94 C130 82 147 74 164 72" />
        <Path d="M118 106 C136 98 153 94 169 96" />
        <Path d="M118 116 C135 115 149 120 159 129" />
        <Path d="M91 132 C83 144 75 154 70 164" />
        <Path d="M109 132 C117 144 125 154 130 164" />
      </G>
      <G fill={colorsEye}>
        <Circle cx="34" cy="63" r="2.4" />
        <Circle cx="47" cy="57" r="2.1" />
        <Circle cx="60" cy="58" r="1.8" />
        <Circle cx="166" cy="63" r="2.4" />
        <Circle cx="153" cy="57" r="2.1" />
        <Circle cx="140" cy="58" r="1.8" />
      </G>
      <Ellipse cx="100" cy="108" rx="11" ry="48" fill={INK} />
      <Circle cx="100" cy="70" r="13" fill={INK} />
      <Circle cx="95" cy="67" r="2.3" fill={colorsEye} />
      <Circle cx="105" cy="67" r="2.3" fill={colorsEye} />
      <Path d="M69 160 C75 168 83 173 93 176" stroke="#FFD08A" strokeWidth={4} opacity={0.45} fill="none" strokeLinecap="round" />
    </>
  );
}

function Honeybee() {
  return (
    <>
      <Ellipse cx="72" cy="91" rx="37" ry="18" fill="#E7F5F0" stroke={INK} strokeWidth={4} transform="rotate(-27 72 91)" />
      <Ellipse cx="128" cy="91" rx="37" ry="18" fill="#E7F5F0" stroke={INK} strokeWidth={4} transform="rotate(27 128 91)" />
      <G stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round">
        <Path d="M58 128 C45 134 34 144 27 158" />
        <Path d="M62 151 C51 160 45 171 43 185" />
        <Path d="M142 128 C155 134 166 144 173 158" />
        <Path d="M138 151 C149 160 155 171 157 185" />
      </G>
      <Path d="M57 58 C51 44 42 35 31 29" stroke={INK} strokeWidth={3.6} fill="none" strokeLinecap="round" />
      <Path d="M143 58 C149 44 158 35 169 29" stroke={INK} strokeWidth={3.6} fill="none" strokeLinecap="round" />
      <Circle cx="29" cy="27" r="3.5" fill={INK} />
      <Circle cx="171" cy="27" r="3.5" fill={INK} />
      <Ellipse cx="100" cy="116" rx="51" ry="61" fill="#F5B841" stroke={INK} strokeWidth={5} />
      <Rect x="51" y="87" width="98" height="18" rx="9" fill={INK} />
      <Rect x="53" y="123" width="94" height="17" rx="8.5" fill={INK} />
      <Rect x="62" y="157" width="76" height="12" rx="6" fill={INK} />
      <Path d="M100 175 L100 188" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <Circle cx="100" cy="60" r="25" fill="#F7CB61" stroke={INK} strokeWidth={4.5} />
      <Circle cx="90" cy="56" r="4.5" fill={INK} />
      <Circle cx="110" cy="56" r="4.5" fill={INK} />
      <Path d="M93 68 C97 72 103 72 107 68" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Path d="M67 107 C73 90 82 83 91 80" stroke="#FFE3A3" strokeWidth={5} opacity={0.55} fill="none" strokeLinecap="round" />
    </>
  );
}

function Caterpillar() {
  const segments = [
    { x: 48, y: 138, r: 23 },
    { x: 72, y: 127, r: 25 },
    { x: 96, y: 120, r: 26 },
    { x: 120, y: 119, r: 27 },
    { x: 144, y: 125, r: 26 },
  ];
  return (
    <>
      <G stroke={INK} strokeWidth={4} strokeLinecap="round">
        {segments.map((segment) => (
          <Path
            key={`leg-${segment.x}`}
            d={`M${segment.x - 5} ${segment.y + 19} L${segment.x - 8} ${segment.y + 35}`}
            fill="none"
          />
        ))}
        {segments.map((segment) => (
          <Path
            key={`leg2-${segment.x}`}
            d={`M${segment.x + 7} ${segment.y + 18} L${segment.x + 11} ${segment.y + 33}`}
            fill="none"
          />
        ))}
      </G>
      {segments.map((segment, index) => (
        <G key={segment.x}>
          <Circle
            cx={segment.x}
            cy={segment.y}
            r={segment.r}
            fill={index % 2 === 0 ? '#8ABF63' : '#7AAE55'}
            stroke={INK}
            strokeWidth={4}
          />
          <Path
            d={`M${segment.x - segment.r + 7} ${segment.y + 4} Q${segment.x} ${segment.y + 13} ${segment.x + segment.r - 7} ${segment.y + 4}`}
            stroke="#F2D25E"
            strokeWidth={7}
            fill="none"
            strokeLinecap="round"
          />
        </G>
      ))}
      <Circle cx="153" cy="120" r="29" fill="#8CC667" stroke={INK} strokeWidth={4.5} />
      <Circle cx="143" cy="113" r="5" fill={INK} />
      <Circle cx="161" cy="113" r="5" fill={INK} />
      <Path d="M145 130 C150 136 157 136 162 130" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <Path d="M140 94 C134 80 124 72 112 68" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <Path d="M160 92 C165 78 173 70 184 65" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <Circle cx="110" cy="66" r="3.5" fill={INK} />
      <Circle cx="186" cy="63" r="3.5" fill={INK} />
      <Circle cx="128" cy="106" r="5" fill="#D7EEA8" opacity={0.5} />
    </>
  );
}

function DungBeetle() {
  return (
    <>
      <G stroke={INK} strokeWidth={5} strokeLinecap="round">
        <Path d="M56 96 C41 87 32 75 26 59" fill="none" />
        <Path d="M52 123 C36 124 24 132 17 146" fill="none" />
        <Path d="M58 151 C44 160 37 171 34 185" fill="none" />
        <Path d="M144 96 C159 87 168 75 174 59" fill="none" />
        <Path d="M148 123 C164 124 176 132 183 146" fill="none" />
        <Path d="M142 151 C156 160 163 171 166 185" fill="none" />
      </G>
      <Path d="M88 64 C78 49 63 41 48 39" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Path d="M112 64 C122 49 137 41 152 39" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Ellipse cx="100" cy="127" rx="62" ry="53" fill="#7D5838" stroke={INK} strokeWidth={5} />
      <Path d="M100 77 L100 178" stroke={INK} strokeWidth={4} opacity={0.7} />
      <Path d="M41 125 C54 106 72 92 97 84 C76 108 66 131 66 151 C57 145 48 137 41 125 Z" fill="#B98B5D" opacity={0.38} />
      <Ellipse cx="100" cy="79" rx="38" ry="23" fill="#5C3D27" stroke={INK} strokeWidth={4.5} />
      <Ellipse cx="100" cy="61" rx="24" ry="18" fill="#6F4A2F" stroke={INK} strokeWidth={4} />
      <Path d="M100 44 C94 31 82 25 69 28" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Path d="M100 45 C106 32 118 27 130 30" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Circle cx="90" cy="59" r="3" fill={colorsEye} />
      <Circle cx="110" cy="59" r="3" fill={colorsEye} />
      <Path d="M51 140 C66 139 82 145 92 155" stroke="#D9B58A" strokeWidth={4} opacity={0.4} fill="none" strokeLinecap="round" />
    </>
  );
}

function FruitFly() {
  return (
    <>
      <Ellipse cx="64" cy="96" rx="40" ry="18" fill="#E7F5F0" stroke={INK} strokeWidth={4} transform="rotate(-30 64 96)" />
      <Ellipse cx="136" cy="96" rx="40" ry="18" fill="#E7F5F0" stroke={INK} strokeWidth={4} transform="rotate(30 136 96)" />
      <G stroke={INK} strokeWidth={4} strokeLinecap="round">
        <Path d="M72 137 C58 146 50 156 47 168" fill="none" />
        <Path d="M84 148 C76 160 73 170 73 182" fill="none" />
        <Path d="M128 137 C142 146 150 156 153 168" fill="none" />
        <Path d="M116 148 C124 160 127 170 127 182" fill="none" />
      </G>
      <Ellipse cx="100" cy="124" rx="36" ry="42" fill="#D89B6C" stroke={INK} strokeWidth={5} />
      <Path d="M100 83 L100 165" stroke={INK} strokeWidth={3} opacity={0.55} />
      <Circle cx="73" cy="80" r="22" fill="#C9553F" stroke={INK} strokeWidth={4.5} />
      <Circle cx="127" cy="80" r="22" fill="#C9553F" stroke={INK} strokeWidth={4.5} />
      <Circle cx="66" cy="75" r="6" fill="#FFE8D7" opacity={0.65} />
      <Circle cx="120" cy="75" r="6" fill="#FFE8D7" opacity={0.65} />
      <Circle cx="88" cy="77" r="2.6" fill={INK} />
      <Circle cx="112" cy="77" r="2.6" fill={INK} />
      <Ellipse cx="100" cy="104" rx="16" ry="15" fill="#E7B785" stroke={INK} strokeWidth={3.5} />
      <Path d="M93 111 C97 115 103 115 107 111" stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <G stroke={INK} strokeWidth={2} opacity={0.55} fill="none">
        <Path d="M38 87 L53 101" />
        <Path d="M46 78 L59 95" />
        <Path d="M162 87 L147 101" />
        <Path d="M154 78 L141 95" />
      </G>
      <Path d="M84 88 C87 78 92 72 99 68" stroke="#F6C9A5" strokeWidth={4} opacity={0.5} fill="none" strokeLinecap="round" />
    </>
  );
}

function Ant() {
  return (
    <>
      <G stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none">
        <Path d="M72 93 C55 82 47 67 45 51" />
        <Path d="M78 109 C58 109 45 116 35 130" />
        <Path d="M82 126 C65 135 55 146 49 161" />
        <Path d="M126 94 C143 82 153 68 156 52" />
        <Path d="M124 110 C144 110 157 118 167 132" />
        <Path d="M120 127 C137 137 147 149 153 164" />
      </G>
      <Path d="M79 62 C70 48 58 39 44 34" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <Path d="M122 62 C131 48 143 39 157 34" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <Circle cx="42" cy="33" r="3.5" fill={INK} />
      <Circle cx="159" cy="33" r="3.5" fill={INK} />
      <Ellipse cx="100" cy="93" rx="34" ry="27" fill="#5A3B28" stroke={INK} strokeWidth={4.5} />
      <Ellipse cx="100" cy="132" rx="42" ry="35" fill="#74492F" stroke={INK} strokeWidth={4.5} />
      <Ellipse cx="100" cy="63" rx="29" ry="24" fill="#4A2F1F" stroke={INK} strokeWidth={4.5} />
      <Circle cx="90" cy="58" r="4.2" fill={colorsEye} />
      <Circle cx="110" cy="58" r="4.2" fill={colorsEye} />
      <Path d="M100 105 C92 106 85 110 81 116" stroke="#A47A57" strokeWidth={3} opacity={0.4} fill="none" />
      <Path d="M100 120 C93 127 89 136 88 145" stroke="#A47A57" strokeWidth={3} opacity={0.35} fill="none" />
    </>
  );
}

function PrayingMantis() {
  return (
    <>
      <G stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none">
        <Path d="M82 139 C67 151 58 166 56 182" />
        <Path d="M96 145 C88 160 85 172 85 187" />
        <Path d="M118 143 C126 158 129 172 129 187" />
        <Path d="M134 137 C148 150 156 164 159 179" />
        <Path d="M90 91 C75 91 63 99 57 111" />
        <Path d="M112 92 C127 94 139 104 146 117" />
      </G>
      <Path
        d="M96 128 C86 146 84 164 90 181 C94 190 112 190 117 178 C124 160 118 140 111 126 Z"
        fill="#6D9D55"
        stroke={INK}
        strokeWidth={4.5}
      />
      <Path
        d="M80 100 C73 117 73 139 84 153 C95 166 114 163 124 149 C135 132 129 110 119 98 C107 87 92 87 80 100 Z"
        fill="#7CB563"
        stroke={INK}
        strokeWidth={4.5}
      />
      <Path d="M91 104 C96 119 98 136 94 150" stroke="#A9D08E" strokeWidth={5} opacity={0.5} fill="none" strokeLinecap="round" />
      <Path d="M100 75 C88 73 79 82 79 94 C79 108 90 116 102 114 C114 112 122 101 120 89 C118 78 111 76 100 75 Z" fill="#8DC474" stroke={INK} strokeWidth={4.5} />
      <Circle cx="88" cy="88" r="10" fill="#DDF0C8" stroke={INK} strokeWidth={3.5} />
      <Circle cx="112" cy="88" r="10" fill="#DDF0C8" stroke={INK} strokeWidth={3.5} />
      <Circle cx="88" cy="88" r="4" fill={INK} />
      <Circle cx="112" cy="88" r="4" fill={INK} />
      <Path d="M96 102 C99 105 103 105 106 102" stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <Path d="M94 69 C89 54 81 42 69 33" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <Path d="M108 69 C114 53 122 42 134 33" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <Path
        d="M73 116 C63 118 56 126 55 136 C55 145 64 148 72 141 L88 125"
        fill="#9AD180"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Path
        d="M127 116 C137 118 144 126 145 136 C145 145 136 148 128 141 L112 125"
        fill="#9AD180"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Path d="M67 136 C78 132 86 129 93 124" stroke={INK} strokeWidth={3} fill="none" />
      <Path d="M133 136 C122 132 114 129 107 124" stroke={INK} strokeWidth={3} fill="none" />
    </>
  );
}

function Cicada() {
  return (
    <>
      <Ellipse cx="58" cy="105" rx="47" ry="25" fill="#EEF7F0" stroke={INK} strokeWidth={4} transform="rotate(-18 58 105)" />
      <Ellipse cx="142" cy="105" rx="47" ry="25" fill="#EEF7F0" stroke={INK} strokeWidth={4} transform="rotate(18 142 105)" />
      <G stroke={INK} strokeWidth={2.1} opacity={0.55} fill="none">
        <Path d="M26 95 C52 90 77 100 96 113" />
        <Path d="M28 106 C54 104 78 112 96 123" />
        <Path d="M31 117 C55 116 77 122 95 130" />
        <Path d="M174 95 C148 90 123 100 104 113" />
        <Path d="M172 106 C146 104 122 112 104 123" />
        <Path d="M169 117 C145 116 123 122 105 130" />
      </G>
      <G stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none">
        <Path d="M77 120 C58 117 44 111 33 99" />
        <Path d="M81 133 C64 140 52 151 45 165" />
        <Path d="M119 120 C138 117 152 111 163 99" />
        <Path d="M119 133 C136 140 148 151 155 165" />
      </G>
      <Path d="M100 96 C121 96 134 114 131 138 C128 162 113 175 100 175 C87 175 72 162 69 138 C66 114 79 96 100 96 Z" fill="#9DA867" stroke={INK} strokeWidth={4.5} />
      <Path d="M100 100 L100 173" stroke={INK} strokeWidth={3} opacity={0.45} />
      <Circle cx="82" cy="78" r="19" fill="#B6C47C" stroke={INK} strokeWidth={4} />
      <Circle cx="118" cy="78" r="19" fill="#B6C47C" stroke={INK} strokeWidth={4} />
      <Circle cx="76" cy="74" r="5.2" fill="#C64D3E" stroke={INK} strokeWidth={2.4} />
      <Circle cx="112" cy="74" r="5.2" fill="#C64D3E" stroke={INK} strokeWidth={2.4} />
      <Circle cx="88" cy="86" r="2.4" fill={INK} />
      <Circle cx="112" cy="86" r="2.4" fill={INK} />
      <Path d="M95 91 C98 94 102 94 105 91" stroke={INK} strokeWidth={2.3} fill="none" strokeLinecap="round" />
      <Path d="M90 69 C86 54 78 44 68 38" stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />
      <Path d="M110 69 C114 54 122 44 132 38" stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />
      <Path d="M82 119 C91 124 100 125 107 122" stroke="#CBD79F" strokeWidth={4} opacity={0.5} fill="none" strokeLinecap="round" />
    </>
  );
}

function Firefly() {
  return (
    <>
      <Circle cx="100" cy="142" r="49" fill="#D8F07C" opacity={0.22} />
      <Circle cx="100" cy="142" r="32" fill="#D8F07C" opacity={0.3} />
      <Ellipse cx="72" cy="94" rx="36" ry="17" fill="#DCEBE7" stroke={INK} strokeWidth={4} transform="rotate(-30 72 94)" />
      <Ellipse cx="128" cy="94" rx="36" ry="17" fill="#DCEBE7" stroke={INK} strokeWidth={4} transform="rotate(30 128 94)" />
      <G stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none">
        <Path d="M72 136 C58 145 50 156 48 168" />
        <Path d="M83 149 C75 160 72 171 72 183" />
        <Path d="M128 136 C142 145 150 156 152 168" />
        <Path d="M117 149 C125 160 128 171 128 183" />
      </G>
      <Ellipse cx="100" cy="112" rx="35" ry="43" fill="#4E4A35" stroke={INK} strokeWidth={5} />
      <Ellipse cx="100" cy="154" rx="31" ry="25" fill="#C9DF65" stroke={INK} strokeWidth={4} />
      <Ellipse cx="100" cy="154" rx="19" ry="15" fill="#F1F7A8" opacity={0.7} />
      <Circle cx="100" cy="65" r="22" fill="#3E3A29" stroke={INK} strokeWidth={4.5} />
      <Circle cx="91" cy="61" r="3.5" fill={colorsEye} />
      <Circle cx="109" cy="61" r="3.5" fill={colorsEye} />
      <Path d="M90 57 C84 43 75 34 64 29" stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />
      <Path d="M110 57 C116 43 125 34 136 29" stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />
      <Path d="M84 88 C91 92 100 94 110 91" stroke="#8D8761" strokeWidth={3} opacity={0.5} fill="none" strokeLinecap="round" />
      <Circle cx="100" cy="154" r="6" fill="#FFFBD1" opacity={0.8} />
    </>
  );
}

function LunaMoth() {
  return (
    <>
      <G stroke={INK} strokeWidth={3.8} fill="none" strokeLinecap="round">
        <Path d="M88 74 C74 55 58 44 42 40" />
        <Path d="M112 74 C126 55 142 44 158 40" />
      </G>
      <Path
        d="M94 97 C73 69 35 51 22 79 C12 100 31 128 59 138 C79 145 91 127 94 111 Z"
        fill="#BCE3C2"
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <Path
        d="M106 97 C127 69 165 51 178 79 C188 100 169 128 141 138 C121 145 109 127 106 111 Z"
        fill="#BCE3C2"
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <Path
        d="M94 113 C83 138 56 160 44 185 C60 191 82 179 96 158 C101 148 99 126 94 113 Z"
        fill="#B3DDB8"
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <Path
        d="M106 113 C117 138 144 160 156 185 C140 191 118 179 104 158 C99 148 101 126 106 113 Z"
        fill="#B3DDB8"
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <Circle cx="53" cy="91" r="9" fill="none" stroke="#6D9D7D" strokeWidth={3} />
      <Circle cx="147" cy="91" r="9" fill="none" stroke="#6D9D7D" strokeWidth={3} />
      <Circle cx="68" cy="105" r="3.2" fill="#6D9D7D" opacity={0.7} />
      <Circle cx="132" cy="105" r="3.2" fill="#6D9D7D" opacity={0.7} />
      <Path d="M44 98 C55 92 64 92 74 98" stroke="#7DB38C" strokeWidth={2.6} fill="none" opacity={0.55} />
      <Path d="M156 98 C145 92 136 92 126 98" stroke="#7DB38C" strokeWidth={2.6} fill="none" opacity={0.55} />
      <Ellipse cx="100" cy="111" rx="11" ry="44" fill="#F1E9C8" stroke={INK} strokeWidth={4} />
      <Circle cx="100" cy="73" r="15" fill="#F1E9C8" stroke={INK} strokeWidth={4} />
      <Circle cx="95" cy="70" r="2.3" fill={INK} />
      <Circle cx="105" cy="70" r="2.3" fill={INK} />
      <Path d="M92 79 C97 83 103 83 108 79" stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <Path d="M82 142 C88 153 92 165 93 177" stroke="#FFFBE8" strokeWidth={3.5} opacity={0.65} fill="none" strokeLinecap="round" />
    </>
  );
}

function Bumblebee() {
  return (
    <>
      <Ellipse cx="68" cy="90" rx="36" ry="18" fill="#E7F5F0" stroke={INK} strokeWidth={4} transform="rotate(-30 68 90)" />
      <Ellipse cx="132" cy="90" rx="36" ry="18" fill="#E7F5F0" stroke={INK} strokeWidth={4} transform="rotate(30 132 90)" />
      <G stroke={INK} strokeWidth={4.5} strokeLinecap="round" fill="none">
        <Path d="M60 132 C48 142 41 154 40 168" />
        <Path d="M70 153 C63 166 61 177 61 188" />
        <Path d="M140 132 C152 142 159 154 160 168" />
        <Path d="M130 153 C137 166 139 177 139 188" />
      </G>
      <Path d="M58 56 C51 41 41 31 29 25" stroke={INK} strokeWidth={3.6} fill="none" strokeLinecap="round" />
      <Path d="M142 56 C149 41 159 31 171 25" stroke={INK} strokeWidth={3.6} fill="none" strokeLinecap="round" />
      <Circle cx="27" cy="23" r="3.5" fill={INK} />
      <Circle cx="173" cy="23" r="3.5" fill={INK} />
      <Ellipse cx="100" cy="115" rx="54" ry="64" fill="#F5C14D" stroke={INK} strokeWidth={5} />
      <Path d="M48 92 C60 84 140 84 152 92 L149 114 C133 106 67 106 51 114 Z" fill={INK} />
      <Path d="M53 137 C68 130 132 130 147 137 L143 157 C128 151 72 151 57 157 Z" fill={INK} />
      <Path d="M66 171 C78 166 122 166 134 171 L126 184 C114 180 86 180 74 184 Z" fill={INK} />
      <Path d="M100 178 L100 191" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <Circle cx="100" cy="59" r="25" fill="#F5C14D" stroke={INK} strokeWidth={4.5} />
      <Circle cx="90" cy="55" r="4.5" fill={INK} />
      <Circle cx="110" cy="55" r="4.5" fill={INK} />
      <Path d="M94 68 C98 71 102 71 106 68" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      <G fill="#E3A92D" opacity={0.38}>
        <Circle cx="76" cy="120" r="5" />
        <Circle cx="89" cy="165" r="4" />
        <Circle cx="121" cy="124" r="4.5" />
        <Circle cx="134" cy="162" r="4" />
      </G>
      <Path d="M67 102 C74 88 83 82 92 79" stroke="#FFE3A3" strokeWidth={5} opacity={0.55} fill="none" strokeLinecap="round" />
    </>
  );
}

const ART: Record<CommonBugId, React.ComponentType> = {
  caterpillar: Caterpillar,
  dung_beetle: DungBeetle,
  ant: Ant,
  luna_moth: LunaMoth,
};

export function BugArt({
  id,
  size = 110,
  title,
  style,
}: {
  id: BugId;
  size?: number;
  title?: string;
  style?: object;
}) {
  const { language } = useGameT();
  const bug = localizeBug(language, BUG_BY_ID[id]);
  const catalog = useSpeciesCatalog((state) => state.items);
  const fieldSpecies = isVipBugId(id)
    ? catalog.find((item) => item.id === id) ?? null
    : null;
  if (fieldSpecies) {
    return (
      <SpeciesVisual
        species={fieldSpecies}
        title={title ?? bug.name}
        size={size}
        style={style}
      />
    );
  }
  if (isVipBugId(id)) {
    return <SpeciesArt id={id} title={title ?? bug.name} size={size} />;
  }
  const Art = ART[id as CommonBugId];
  if (!Art) return null;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      style={style}
      accessibilityLabel={title ?? bug.name}
      accessibilityRole="image"
    >
      <Shadow rx={id === 'caterpillar' ? 64 : 48} />
      <Art />
    </Svg>
  );
}
