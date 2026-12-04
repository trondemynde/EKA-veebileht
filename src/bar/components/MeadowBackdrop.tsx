import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

export function MeadowBackdrop() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={['#DFF3E8', '#F8EFD5', '#FFF4DC']}
        locations={[0, 0.58, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMax slice"
      >
        <Circle cx="339" cy="55" r="31" fill="#FFE08A" opacity="0.95" />
        <Circle cx="339" cy="55" r="40" fill="none" stroke="#FFE08A" strokeWidth="4" opacity="0.34" />
        <G fill="#FFFDF7" opacity="0.8">
          <Ellipse cx="73" cy="59" rx="31" ry="13" />
          <Ellipse cx="95" cy="54" rx="22" ry="11" />
          <Ellipse cx="52" cy="53" rx="17" ry="10" />
          <Ellipse cx="242" cy="38" rx="25" ry="10" />
          <Ellipse cx="260" cy="34" rx="17" ry="8" />
        </G>
        <Path d="M-20 226 C38 164 105 174 147 206 C184 234 225 207 262 187 C310 160 360 187 425 231 L425 310 L-20 310 Z" fill="#CBE4B3" />
        <Path d="M-20 252 C46 208 101 226 143 246 C198 273 240 236 291 225 C341 215 383 240 425 264 L425 310 L-20 310 Z" fill="#B5D79C" />
        <Path d="M-20 277 C40 247 91 258 137 270 C195 285 239 262 287 257 C342 251 383 273 425 288 L425 310 L-20 310 Z" fill="#9BC57F" />
        <G stroke="#4E7A4E" strokeWidth="2" strokeLinecap="round" fill="none">
          <Path d="M42 262 C41 247 42 238 46 228" />
          <Path d="M47 239 C53 235 57 229 58 222" />
          <Path d="M44 246 C37 241 33 235 32 228" />
          <Path d="M310 274 C309 261 311 252 315 243" />
          <Path d="M315 253 C321 249 324 243 326 236" />
          <Path d="M311 260 C304 256 301 250 300 244" />
        </G>
        <G>
          <Circle cx="48" cy="222" r="8" fill="#F4A0A8" />
          <Circle cx="48" cy="222" r="3.5" fill="#F7D06B" />
          <Circle cx="57" cy="234" r="6.5" fill="#F7C2A6" />
          <Circle cx="33" cy="228" r="6" fill="#F4A0A8" />
          <Circle cx="325" cy="237" r="7" fill="#C5A3D8" />
          <Circle cx="325" cy="237" r="3" fill="#F7D06B" />
          <Circle cx="300" cy="244" r="5.5" fill="#F4A0A8" />
        </G>
        <G fill="#FFF4DC" opacity="0.6">
          <Circle cx="186" cy="247" r="2" />
          <Circle cx="204" cy="233" r="1.6" />
          <Circle cx="368" cy="236" r="2.2" />
          <Circle cx="84" cy="282" r="1.8" />
          <Circle cx="276" cy="286" r="1.5" />
        </G>
        <Path d="M153 80 C160 76 166 76 172 80" stroke="#6E9C7E" strokeWidth="2" fill="none" strokeLinecap="round" />
        <Path d="M160 74 C165 70 171 70 176 73" stroke="#6E9C7E" strokeWidth="2" fill="none" strokeLinecap="round" />
      </Svg>
    </View>
  );
}
