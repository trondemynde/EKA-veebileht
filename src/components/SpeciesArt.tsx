import { useId } from 'react';
import { Platform } from 'react-native';
import Svg from 'react-native-svg';
import type { SeedSpeciesId } from '../data/species';

type ArtProps = {
  id: SeedSpeciesId;
  title?: string;
  size?: number | string;
};

function Eremiitpornikas() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const legs = [
    'M166 196 C146 184 126 174 109 177 L94 168',
    'M158 220 C136 221 118 231 107 246 L92 251',
    'M163 246 C145 263 131 281 127 302 L117 317',
  ];
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-shell`} cx="35%" cy="25%" r="85%">
          <stop offset="0%" stopColor="#9a7650" />
          <stop offset="42%" stopColor="#68482f" />
          <stop offset="100%" stopColor="#332318" />
        </radialGradient>
        <linearGradient id={`${uid}-leg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4b3423" />
          <stop offset="100%" stopColor="#21160e" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="343" rx="104" ry="17" fill="#1b241c" opacity=".12" />
      <g
        fill="none"
        stroke={`url(#${uid}-leg)`}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {legs.map((d) => (
          <path key={d} d={d} />
        ))}
        <g transform="translate(400 0) scale(-1 1)">
          {legs.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </g>
      <g fill="none" stroke="#2b1d12" strokeWidth="4" strokeLinecap="round">
        <path d="M183 145 C168 128 150 116 132 105" />
        <path d="M217 145 C232 128 250 116 268 105" />
        <g fill="#2b1d12" stroke="none">
          <circle cx="132" cy="105" r="4.5" />
          <circle cx="126" cy="99" r="3.5" />
          <circle cx="268" cy="105" r="4.5" />
          <circle cx="274" cy="99" r="3.5" />
        </g>
      </g>
      <path
        d="M183 137 C177 126 171 122 165 120 M217 137 C223 126 229 122 235 120"
        fill="none"
        stroke="#24170e"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <ellipse cx="200" cy="153" rx="27" ry="20" fill="#2b1c11" />
      <circle cx="184" cy="151" r="4" fill="#0f0a06" />
      <circle cx="216" cy="151" r="4" fill="#0f0a06" />
      <circle cx="178" cy="144" r="3" fill="#b59a76" opacity=".35" />
      <path
        d="M200 164 C232 162 254 178 255 199 C256 214 232 222 200 222 C168 222 144 214 145 199 C146 178 168 162 200 164 Z"
        fill={`url(#${uid}-shell)`}
        stroke="#2a1b11"
        strokeWidth="3"
      />
      <path
        d="M200 213 C238 213 269 237 272 275 C275 312 245 339 200 343 C155 339 125 312 128 275 C131 237 162 213 200 213 Z"
        fill={`url(#${uid}-shell)`}
        stroke="#24170f"
        strokeWidth="4"
      />
      <path d="M200 214 L200 342" stroke="#26180f" strokeWidth="3" opacity=".85" />
      <g fill="none" stroke="#2d1d12" strokeWidth="2" opacity=".55">
        <path d="M177 223 C158 247 152 289 166 324" />
        <path d="M158 233 C143 256 140 289 150 315" />
        <path d="M223 223 C242 247 248 289 234 324" />
        <path d="M242 233 C257 256 260 289 250 315" />
      </g>
      <g fill="#2e1d12" opacity=".55">
        <circle cx="170" cy="250" r="2" />
        <circle cx="165" cy="270" r="2" />
        <circle cx="163" cy="290" r="2" />
        <circle cx="168" cy="309" r="2" />
        <circle cx="230" cy="250" r="2" />
        <circle cx="235" cy="270" r="2" />
        <circle cx="237" cy="290" r="2" />
        <circle cx="232" cy="309" r="2" />
      </g>
      <path
        d="M162 232 C151 252 148 280 156 305 C146 280 148 252 162 232 Z"
        fill="#d0ac7c"
        opacity=".28"
      />
      <path
        d="M236 231 C246 252 248 278 241 300 C250 278 248 252 236 231 Z"
        fill="#d0ac7c"
        opacity=".2"
      />
      <path
        d="M200 166 C213 166 224 169 233 174 C220 172 210 171 200 171 C190 171 180 172 167 174 C176 169 187 166 200 166 Z"
        fill="#c5a87b"
        opacity=".28"
      />
      <g fill="#d3b184" opacity=".28">
        <ellipse cx="184" cy="190" rx="11" ry="4" />
        <ellipse cx="216" cy="190" rx="11" ry="4" />
      </g>
    </>
  );
}

function VaikePunalamesklane() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const legs = [
    'M170 178 C151 166 134 158 118 160 L104 150',
    'M162 202 C140 203 122 213 110 228 L96 233',
    'M166 228 C148 245 134 263 130 284 L120 299',
  ];
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-shell`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e17a52" />
          <stop offset="38%" stopColor="#bd452b" />
          <stop offset="100%" stopColor="#7e2818" />
        </linearGradient>
        <linearGradient id={`${uid}-pronotum`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#71311f" />
          <stop offset="100%" stopColor="#34140c" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="337" rx="83" ry="14" fill="#1b241c" opacity=".12" />
      <g
        fill="none"
        stroke="#4b2417"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {legs.map((d) => (
          <path key={d} d={d} />
        ))}
        <g transform="translate(400 0) scale(-1 1)">
          {legs.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </g>
      <g fill="none" stroke="#2a160f" strokeWidth="3.2" strokeLinecap="round">
        <path d="M190 136 C176 115 160 97 143 84" />
        <path d="M210 136 C224 115 240 97 257 84" />
        <g fill="#2a160f" stroke="none">
          <circle cx="143" cy="84" r="3.5" />
          <circle cx="136" cy="77" r="3" />
          <circle cx="257" cy="84" r="3.5" />
          <circle cx="264" cy="77" r="3" />
        </g>
      </g>
      <ellipse cx="200" cy="140" rx="22" ry="16" fill="#2a150e" />
      <circle cx="187" cy="139" r="3.2" fill="#0d0805" />
      <circle cx="213" cy="139" r="3.2" fill="#0d0805" />
      <path
        d="M200 150 C222 149 240 159 242 175 C244 188 223 194 200 194 C177 194 156 188 158 175 C160 159 178 149 200 150 Z"
        fill={`url(#${uid}-pronotum)`}
        stroke="#2a150e"
        strokeWidth="2.5"
      />
      <path
        d="M200 185 C230 185 250 205 252 240 C254 282 231 319 200 327 C169 319 146 282 148 240 C150 205 170 185 200 185 Z"
        fill={`url(#${uid}-shell)`}
        stroke="#481b10"
        strokeWidth="3.5"
      />
      <path d="M200 186 L200 326" stroke="#4b1d11" strokeWidth="2.5" opacity=".9" />
      <g fill="none" stroke="#6c2415" strokeWidth="1.7" opacity=".55">
        <path d="M181 193 C166 216 162 261 174 308" />
        <path d="M162 204 C151 229 149 267 157 299" />
        <path d="M219 193 C234 216 238 261 226 308" />
        <path d="M238 204 C249 229 251 267 243 299" />
      </g>
      <g fill="#5a1e11" opacity=".5">
        <circle cx="172" cy="225" r="1.8" />
        <circle cx="168" cy="245" r="1.8" />
        <circle cx="168" cy="265" r="1.8" />
        <circle cx="173" cy="287" r="1.8" />
        <circle cx="228" cy="225" r="1.8" />
        <circle cx="232" cy="245" r="1.8" />
        <circle cx="232" cy="265" r="1.8" />
        <circle cx="227" cy="287" r="1.8" />
      </g>
      <path
        d="M169 216 C161 240 161 279 171 303 C158 278 158 239 169 216 Z"
        fill="#f3b08c"
        opacity=".3"
      />
      <path
        d="M231 216 C239 240 239 279 229 303 C242 278 242 239 231 216 Z"
        fill="#f3b08c"
        opacity=".2"
      />
      <path
        d="M200 188 C214 188 227 192 235 198 C221 195 211 194 200 194 C189 194 179 195 165 198 C173 192 186 188 200 188 Z"
        fill="#f0a37d"
        opacity=".28"
      />
    </>
  );
}

function Mannisinelane() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const legs = [
    'M178 180 C158 169 141 162 126 164 L113 155',
    'M170 204 C148 206 130 215 118 230 L104 235',
    'M174 230 C156 247 143 264 139 285 L129 300',
  ];
  const ridges = ['M184 192 C170 220 166 271 176 321', 'M174 197 C158 226 153 274 162 317'];
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-shell`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#71684d" />
          <stop offset="42%" stopColor="#4b4737" />
          <stop offset="100%" stopColor="#24231b" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="334" rx="72" ry="13" fill="#1b241c" opacity=".12" />
      <g
        fill="none"
        stroke="#2b291f"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {legs.map((d) => (
          <path key={d} d={d} />
        ))}
        <g transform="translate(400 0) scale(-1 1)">
          {legs.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </g>
      <g fill="none" stroke="#29271e" strokeWidth="3.2" strokeLinecap="round">
        <path d="M190 139 C179 122 166 107 151 97" />
        <path d="M210 139 C221 122 234 107 249 97" />
        <g fill="#29271e" stroke="none">
          <circle cx="151" cy="97" r="3.2" />
          <circle cx="145" cy="91" r="2.8" />
          <circle cx="249" cy="97" r="3.2" />
          <circle cx="255" cy="91" r="2.8" />
        </g>
      </g>
      <ellipse cx="200" cy="144" rx="19" ry="14" fill="#25241c" />
      <circle cx="189" cy="143" r="2.8" fill="#0e0e0a" />
      <circle cx="211" cy="143" r="2.8" fill="#0e0e0a" />
      <path
        d="M200 153 C220 152 234 161 236 175 C238 188 221 194 200 194 C179 194 162 188 164 175 C166 161 180 152 200 153 Z"
        fill="#353328"
        stroke="#24231b"
        strokeWidth="2.5"
      />
      <path
        d="M200 185 C225 185 242 204 244 238 C246 278 227 314 200 326 C173 314 154 278 156 238 C158 204 175 185 200 185 Z"
        fill={`url(#${uid}-shell)`}
        stroke="#24231b"
        strokeWidth="3"
      />
      <path d="M200 186 L200 325" stroke="#1d1c15" strokeWidth="2.5" opacity=".9" />
      <g fill="none" stroke="#8b7b57" strokeWidth="2.2" opacity=".55">
        {ridges.map((d) => (
          <path key={d} d={d} />
        ))}
        <g transform="translate(400 0) scale(-1 1)">
          {ridges.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </g>
      <g stroke="#b4a173" strokeWidth="1.3" strokeLinecap="round" opacity=".55">
        <path d="M171 215 l-8 -5" />
        <path d="M166 238 l-9 -3" />
        <path d="M167 262 l-8 1" />
        <path d="M173 288 l-8 5" />
        <path d="M229 215 l8 -5" />
        <path d="M234 238 l9 -3" />
        <path d="M233 262 l8 1" />
        <path d="M227 288 l8 5" />
      </g>
      <g fill="#b9a573" opacity=".5">
        <circle cx="163" cy="226" r="1.5" />
        <circle cx="158" cy="248" r="1.5" />
        <circle cx="161" cy="272" r="1.5" />
        <circle cx="237" cy="226" r="1.5" />
        <circle cx="242" cy="248" r="1.5" />
        <circle cx="239" cy="272" r="1.5" />
      </g>
      <path
        d="M170 210 C162 238 162 278 173 305 C157 278 157 238 170 210 Z"
        fill="#d6c69d"
        opacity=".16"
      />
    </>
  );
}

function ButterflyBase({
  body,
  children,
  antennae = true,
}: {
  body: string;
  children: React.ReactNode;
  antennae?: boolean;
}) {
  return (
    <>
      <ellipse cx="200" cy="343" rx="104" ry="15" fill="#1b241c" opacity=".1" />
      {children}
      <ellipse cx="200" cy="264" rx="7.5" ry="43" fill={body} />
      <ellipse cx="200" cy="216" rx="14" ry="26" fill={body} />
      <circle cx="200" cy="184" r="12" fill={body} />
      {antennae && (
        <g fill="none" stroke={body} strokeWidth="3" strokeLinecap="round">
          <path d="M193 177 C183 158 174 145 162 136" />
          <path d="M207 177 C217 158 226 145 238 136" />
          <g fill={body} stroke="none">
            <circle cx="162" cy="136" r="4" />
            <circle cx="238" cy="136" r="4" />
          </g>
        </g>
      )}
      <circle cx="194" cy="181" r="2.2" fill="#efe9da" opacity=".8" />
      <circle cx="206" cy="181" r="2.2" fill="#efe9da" opacity=".8" />
    </>
  );
}

function Arion() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const forewing =
    'M196 200 C170 170 140 130 104 112 C82 101 64 116 68 141 C74 178 112 216 160 236 C174 242 188 244 197 244 Z';
  const hindwing =
    'M196 242 C170 258 145 296 137 326 C131 351 150 364 171 347 C191 331 201 286 202 252 Z';
  const spots = [
    [96, 141, 7],
    [116, 163, 6],
    [138, 185, 5.5],
    [157, 207, 4.5],
  ] as const;
  return (
    <ButterflyBase body="#2d3340">
      <defs>
        <linearGradient id={`${uid}-wing`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#89a2d1" />
          <stop offset="55%" stopColor="#637cb0" />
          <stop offset="100%" stopColor="#4c6497" />
        </linearGradient>
      </defs>
      <g stroke="#202a3b" strokeWidth="13" strokeLinejoin="round">
        <path d={forewing} fill={`url(#${uid}-wing)`} />
        <path d={hindwing} fill={`url(#${uid}-wing)`} />
      </g>
      <g transform="translate(400 0) scale(-1 1)" stroke="#202a3b" strokeWidth="13" strokeLinejoin="round">
        <path d={forewing} fill={`url(#${uid}-wing)`} />
        <path d={hindwing} fill={`url(#${uid}-wing)`} />
      </g>
      <g fill="#202a3b">
        {spots.map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} />
        ))}
        <circle cx="164" cy="301" r="5" />
        <circle cx="182" cy="328" r="4" />
        <circle cx="236" cy="301" r="5" />
        <circle cx="218" cy="328" r="4" />
      </g>
      <g fill="#d08437">
        <ellipse cx="146" cy="331" rx="5" ry="8" transform="rotate(-25 146 331)" />
        <ellipse cx="160" cy="342" rx="4" ry="6" transform="rotate(-20 160 342)" />
        <ellipse cx="254" cy="331" rx="5" ry="8" transform="rotate(25 254 331)" />
        <ellipse cx="240" cy="342" rx="4" ry="6" transform="rotate(20 240 342)" />
      </g>
      <g fill="none" stroke="#f1ecdf" strokeWidth="2" strokeDasharray="2 6" opacity=".65">
        <path d={forewing} />
        <path d={hindwing} />
        <g transform="translate(400 0) scale(-1 1)">
          <path d={forewing} />
          <path d={hindwing} />
        </g>
      </g>
      <g fill="none" stroke="#3b4d71" strokeWidth="1.2" opacity=".5">
        <path d="M192 212 C165 185 132 150 92 124" />
        <path d="M195 230 C160 220 122 203 82 176" />
        <path d="M197 252 C178 270 157 305 148 330" />
      </g>
      <path d="M184 208 C173 195 160 183 145 173" fill="none" stroke="#d5e0f2" strokeWidth="3" opacity=".28" />
    </ButterflyBase>
  );
}

function Alcon() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const forewing =
    'M196 199 C172 168 143 128 106 110 C82 98 62 115 67 141 C74 180 113 218 161 238 C175 244 189 246 198 246 Z';
  const hindwing =
    'M196 243 C168 260 142 298 135 330 C130 355 151 367 172 348 C192 330 202 286 203 252 Z';
  return (
    <ButterflyBase body="#31313c">
      <defs>
        <linearGradient id={`${uid}-wing`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8a9cc4" />
          <stop offset="58%" stopColor="#63769f" />
          <stop offset="100%" stopColor="#475a85" />
        </linearGradient>
      </defs>
      <g stroke="#242634" strokeWidth="19" strokeLinejoin="round">
        <path d={forewing} fill={`url(#${uid}-wing)`} />
        <path d={hindwing} fill={`url(#${uid}-wing)`} />
      </g>
      <g transform="translate(400 0) scale(-1 1)" stroke="#242634" strokeWidth="19" strokeLinejoin="round">
        <path d={forewing} fill={`url(#${uid}-wing)`} />
        <path d={hindwing} fill={`url(#${uid}-wing)`} />
      </g>
      <g fill="#242634">
        <circle cx="104" cy="142" r="8" />
        <circle cx="123" cy="165" r="7" />
        <circle cx="145" cy="188" r="6" />
        <circle cx="165" cy="209" r="5" />
        <circle cx="148" cy="315" r="6" />
        <circle cx="169" cy="337" r="5" />
        <circle cx="296" cy="142" r="8" />
        <circle cx="277" cy="165" r="7" />
        <circle cx="255" cy="188" r="6" />
        <circle cx="235" cy="209" r="5" />
        <circle cx="252" cy="315" r="6" />
        <circle cx="231" cy="337" r="5" />
      </g>
      <g fill="none" stroke="#f1ece0" strokeWidth="2.2" strokeDasharray="2 5" opacity=".75">
        <path d={forewing} />
        <path d={hindwing} />
        <g transform="translate(400 0) scale(-1 1)">
          <path d={forewing} />
          <path d={hindwing} />
        </g>
      </g>
      <g fill="none" stroke="#4a5d85" strokeWidth="1.2" opacity=".45">
        <path d="M192 212 C166 185 133 150 94 123" />
        <path d="M195 230 C160 220 122 202 82 174" />
        <path d="M198 253 C180 272 159 307 149 334" />
      </g>
      <path
        d="M179 205 C169 191 156 179 141 170"
        fill="none"
        stroke="#dae2f0"
        strokeWidth="3"
        opacity=".25"
      />
    </ButterflyBase>
  );
}

function SuurKuldtiib() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const forewing =
    'M196 205 C174 176 146 140 112 121 C91 110 74 122 77 145 C82 179 116 212 159 232 C173 238 187 240 196 240 Z';
  const hindwing =
    'M196 241 C172 258 151 294 145 324 C141 345 157 357 174 343 C190 329 199 287 200 252 Z';
  return (
    <ButterflyBase body="#4a3324">
      <defs>
        <linearGradient id={`${uid}-wing`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e59a4d" />
          <stop offset="55%" stopColor="#cf762c" />
          <stop offset="100%" stopColor="#b85f20" />
        </linearGradient>
      </defs>
      <g stroke="#452819" strokeWidth="11" strokeLinejoin="round">
        <path d={forewing} fill={`url(#${uid}-wing)`} />
        <path d={hindwing} fill={`url(#${uid}-wing)`} />
      </g>
      <g transform="translate(400 0) scale(-1 1)" stroke="#452819" strokeWidth="11" strokeLinejoin="round">
        <path d={forewing} fill={`url(#${uid}-wing)`} />
        <path d={hindwing} fill={`url(#${uid}-wing)`} />
      </g>
      <g fill="#3c2416">
        <circle cx="102" cy="148" r="6" />
        <circle cx="122" cy="171" r="5" />
        <circle cx="145" cy="194" r="4.5" />
        <circle cx="298" cy="148" r="6" />
        <circle cx="278" cy="171" r="5" />
        <circle cx="255" cy="194" r="4.5" />
      </g>
      <g fill="none" stroke="#4a2a18" strokeWidth="1.4" opacity=".5">
        <path d="M192 214 C170 188 140 154 104 132" />
        <path d="M195 229 C164 219 128 203 92 179" />
        <path d="M198 252 C182 273 165 307 157 332" />
      </g>
      <path
        d="M181 208 C171 195 158 183 144 174"
        fill="none"
        stroke="#f6c78d"
        strokeWidth="3"
        opacity=".4"
      />
      <g fill="#f4d6a8" opacity=".7">
        <circle cx="150" cy="335" r="1.8" />
        <circle cx="163" cy="344" r="1.6" />
        <circle cx="250" cy="335" r="1.8" />
        <circle cx="237" cy="344" r="1.6" />
      </g>
    </ButterflyBase>
  );
}

function MustlaikApollo() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const forewing =
    'M196 200 C171 170 142 132 106 114 C83 102 64 117 68 142 C74 179 112 216 160 236 C174 242 188 244 197 244 Z';
  const hindwing =
    'M196 242 C171 259 147 296 140 327 C135 351 154 364 173 348 C192 331 202 287 203 252 Z';
  return (
    <ButterflyBase body="#33332c">
      <defs>
        <linearGradient id={`${uid}-wing`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7f0de" />
          <stop offset="60%" stopColor="#eee5cf" />
          <stop offset="100%" stopColor="#e4d8bf" />
        </linearGradient>
      </defs>
      <g stroke="#2c2b24" strokeWidth="6" strokeLinejoin="round">
        <path d={forewing} fill={`url(#${uid}-wing)`} />
        <path d={hindwing} fill={`url(#${uid}-wing)`} />
      </g>
      <g transform="translate(400 0) scale(-1 1)" stroke="#2c2b24" strokeWidth="6" strokeLinejoin="round">
        <path d={forewing} fill={`url(#${uid}-wing)`} />
        <path d={hindwing} fill={`url(#${uid}-wing)`} />
      </g>
      <g fill="none" stroke="#514b3b" strokeWidth="1.2" opacity=".55">
        <path d="M193 210 C166 184 132 149 92 123" />
        <path d="M195 224 C163 214 126 197 85 169" />
        <path d="M196 236 C177 225 152 210 125 194" />
        <path d="M197 252 C180 274 159 307 150 332" />
        <path d="M199 264 C191 286 181 319 178 342" />
        <g transform="translate(400 0) scale(-1 1)">
          <path d="M193 210 C166 184 132 149 92 123" />
          <path d="M195 224 C163 214 126 197 85 169" />
          <path d="M196 236 C177 225 152 210 125 194" />
          <path d="M197 252 C180 274 159 307 150 332" />
          <path d="M199 264 C191 286 181 319 178 342" />
        </g>
      </g>
      <g fill="#2b2a24">
        <circle cx="105" cy="143" r="6" />
        <circle cx="126" cy="166" r="5" />
        <circle cx="149" cy="190" r="4" />
        <circle cx="295" cy="143" r="6" />
        <circle cx="274" cy="166" r="5" />
        <circle cx="251" cy="190" r="4" />
      </g>
      <g>
        <circle cx="155" cy="306" r="13" fill="#efe7d3" stroke="#2c2b24" strokeWidth="3" />
        <circle cx="155" cy="306" r="8" fill="#bf3b25" />
        <circle cx="245" cy="306" r="13" fill="#efe7d3" stroke="#2c2b24" strokeWidth="3" />
        <circle cx="245" cy="306" r="8" fill="#bf3b25" />
      </g>
      <g fill="#2b2a24" opacity=".85">
        <rect x="87" y="154" width="4" height="18" rx="2" transform="rotate(-45 89 163)" />
        <rect x="108" y="174" width="4" height="16" rx="2" transform="rotate(-45 110 182)" />
        <rect x="305" y="154" width="4" height="18" rx="2" transform="rotate(45 307 163)" />
        <rect x="284" y="174" width="4" height="16" rx="2" transform="rotate(45 286 182)" />
      </g>
      <g fill="none" stroke="#fdf8ec" strokeWidth="2" strokeDasharray="2 6" opacity=".8">
        <path d={forewing} />
        <path d={hindwing} />
        <g transform="translate(400 0) scale(-1 1)">
          <path d={forewing} />
          <path d={hindwing} />
        </g>
      </g>
    </ButterflyBase>
  );
}

function RoheVesihobu() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const forewing =
    'M184 164 C150 144 92 116 45 109 C25 106 16 122 29 136 C60 168 125 192 180 197 Z';
  const hindwing =
    'M184 196 C138 201 82 221 48 247 C32 260 38 276 58 269 C110 253 158 232 188 214 Z';
  const veins = [
    'M178 168 C143 151 94 130 52 119',
    'M179 176 C139 164 92 148 43 135',
    'M181 184 C145 179 101 170 48 159',
    'M182 190 C150 190 111 192 70 196',
    'M180 205 C144 211 102 224 64 240',
    'M183 215 C151 220 116 235 86 252',
  ];
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-thorax`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8fbb6b" />
          <stop offset="55%" stopColor="#5e8d52" />
          <stop offset="100%" stopColor="#365c3a" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="360" rx="98" ry="14" fill="#1b241c" opacity=".1" />
      <g fill="#edf3e8" fillOpacity=".82" stroke="#4b5f4f" strokeWidth="1.8" strokeLinejoin="round">
        <path d={forewing} />
        <path d={hindwing} />
        <g transform="translate(400 0) scale(-1 1)">
          <path d={forewing} />
          <path d={hindwing} />
        </g>
      </g>
      <g fill="none" stroke="#5f7462" strokeWidth="1" opacity=".65">
        {veins.map((d) => (
          <path key={d} d={d} />
        ))}
        <g transform="translate(400 0) scale(-1 1)">
          {veins.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <path d="M46 116 L172 188 M42 143 L168 192 M52 171 L164 196 M58 245 L174 208 M74 256 L178 218" />
        <path d="M354 116 L228 188 M358 143 L232 192 M348 171 L236 196 M342 245 L226 208 M326 256 L222 218" />
      </g>
      <g fill="#3e4a3a" opacity=".85">
        <path d="M52 113 L66 111 L70 122 L56 124 Z" />
        <path d="M50 241 L64 234 L70 245 L56 252 Z" />
        <path d="M348 113 L334 111 L330 122 L344 124 Z" />
        <path d="M350 241 L336 234 L330 245 L344 252 Z" />
      </g>
      <g fill="none" stroke="#2f3b2a" strokeWidth="6" strokeLinecap="round">
        <path d="M174 174 C150 175 132 185 122 200 L110 205" />
        <path d="M174 190 C146 196 128 208 120 223 L108 228" />
        <path d="M178 204 C158 219 146 232 142 248 L132 258" />
        <g transform="translate(400 0) scale(-1 1)">
          <path d="M174 174 C150 175 132 185 122 200 L110 205" />
          <path d="M174 190 C146 196 128 208 120 223 L108 228" />
          <path d="M178 204 C158 219 146 232 142 248 L132 258" />
        </g>
      </g>
      <path
        d="M188 180 L212 180 L207 354 L200 372 L193 354 Z"
        fill="#343d28"
        stroke="#222a1c"
        strokeWidth="2"
      />
      <g fill="#d8b44e">
        <rect x="189" y="187" width="22" height="10" rx="4" />
        <rect x="188" y="211" width="24" height="9" rx="4" />
        <rect x="188" y="234" width="24" height="8" rx="4" />
        <rect x="189" y="256" width="22" height="8" rx="4" />
        <rect x="190" y="278" width="20" height="7" rx="3.5" />
        <rect x="192" y="299" width="16" height="6" rx="3" />
        <rect x="194" y="319" width="12" height="5" rx="2.5" />
      </g>
      <path d="M200 186 L200 365" stroke="#20261a" strokeWidth="1.4" opacity=".6" />
      <g stroke="#2c3522" strokeWidth="2" opacity=".8">
        <path d="M188 198 L180 201" />
        <path d="M188 222 L180 226" />
        <path d="M188 245 L181 250" />
        <path d="M212 198 L220 201" />
        <path d="M212 222 L220 226" />
        <path d="M212 245 L219 250" />
      </g>
      <ellipse cx="200" cy="158" rx="34" ry="30" fill={`url(#${uid}-thorax)`} stroke="#2c452c" strokeWidth="2" />
      <path
        d="M166 151 C176 146 184 146 191 150 L189 166 C181 162 174 160 166 161 Z"
        fill="#2f4a2c"
        opacity=".7"
      />
      <path
        d="M234 151 C224 146 216 146 209 150 L211 166 C219 162 226 160 234 161 Z"
        fill="#2f4a2c"
        opacity=".7"
      />
      <path d="M200 132 L200 184" stroke="#314b2c" strokeWidth="2" opacity=".55" />
      <circle cx="181" cy="112" r="21" fill="#7fae68" stroke="#2c452c" strokeWidth="2" />
      <circle cx="219" cy="112" r="21" fill="#7fae68" stroke="#2c452c" strokeWidth="2" />
      <circle cx="177" cy="108" r="7" fill="#c4d9b1" opacity=".45" />
      <circle cx="215" cy="108" r="7" fill="#c4d9b1" opacity=".45" />
      <ellipse cx="200" cy="124" rx="18" ry="13" fill="#4a6c42" />
      <g fill="#d8b44e">
        <circle cx="192" cy="126" r="2.5" />
        <circle cx="208" cy="126" r="2.5" />
      </g>
      <g fill="none" stroke="#2f3b2a" strokeWidth="3" strokeLinecap="round">
        <path d="M188 94 C180 84 172 78 162 74" />
        <path d="M212 94 C220 84 228 78 238 74" />
      </g>
    </>
  );
}

const ART: Record<SeedSpeciesId, () => React.ReactElement> = {
  eremiitpornikas: Eremiitpornikas,
  'vaike-punalamesklane': VaikePunalamesklane,
  'nomme-tahniksinitiib': Arion,
  'soo-tahniksinitiib': Alcon,
  'suur-kuldtiib': SuurKuldtiib,
  'mustlaik-apollo': MustlaikApollo,
  'rohe-vesihobu': RoheVesihobu,
  mannisinelane: Mannisinelane,
};

export function SpeciesArt({ id, title, size = '100%' }: ArtProps) {
  const Art = ART[id];
  if (!Art) return null;
  return (
    <Svg
      viewBox="0 0 400 400"
      width={size}
      height={size}
      accessible={Platform.OS === 'web' ? undefined : Boolean(title)}
      accessibilityRole={title ? 'image' : undefined}
      accessibilityLabel={title}
    >
      <Art />
    </Svg>
  );
}
