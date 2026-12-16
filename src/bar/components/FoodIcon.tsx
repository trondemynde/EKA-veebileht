import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { FOOD_BY_ID } from '../game/data';
import { localizeFood } from '../i18n';
import { useGameT } from '../useGameT';
import type { FoodId } from '../game/types';

const INK = '#3A2B1F';

function Bowl({ fill }: { fill: string }) {
  return (
    <>
      <Path d="M10 35 C12 50 23 56 32 56 C41 56 52 50 54 35 Z" fill="#FFFDF7" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <Path d="M11 35 C20 40 44 40 53 35" stroke={INK} strokeWidth="2" fill="none" />
      <Ellipse cx="32" cy="34" rx="20" ry="8" fill={fill} stroke={INK} strokeWidth="2.2" />
    </>
  );
}

function AphidMash() {
  return (
    <>
      <Bowl fill="#8FB35A" />
      <Path d="M16 32 C19 24 25 21 31 23 C39 20 47 24 49 32 C40 38 24 38 16 32 Z" fill="#7FA24F" stroke={INK} strokeWidth="2.2" />
      <Circle cx="25" cy="29" r="2" fill="#4D6D2F" />
      <Circle cx="35" cy="26" r="1.8" fill="#4D6D2F" />
      <Circle cx="42" cy="30" r="1.6" fill="#4D6D2F" />
      <Path d="M22 46 C27 43 37 43 42 46" stroke="#C4DFA0" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </>
  );
}

function FlowerNectar() {
  return (
    <>
      <Path d="M32 13 C27 4 15 7 17 18 C7 16 3 28 12 33 C6 42 18 49 25 41 C27 52 39 51 39 41 C49 49 58 40 51 32 C60 27 55 15 46 18 C47 7 36 4 32 13 Z" fill="#F2A7B4" stroke={INK} strokeWidth="2.3" strokeLinejoin="round" />
      <Circle cx="32" cy="30" r="11" fill="#F7D06B" stroke={INK} strokeWidth="2.2" />
      <Path d="M32 25 C35 29 35 33 32 36 C29 33 29 29 32 25 Z" fill="#E0A33B" />
      <Circle cx="46" cy="44" r="4.2" fill="#F5B841" stroke={INK} strokeWidth="1.7" />
      <Path d="M45 50 C46 53 46 55 44 58" stroke="#D98F19" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  );
}

function LeafWrap() {
  return (
    <>
      <Path d="M11 46 C7 30 20 13 51 12 C53 37 42 53 19 53 C15 53 12 50 11 46 Z" fill="#7BA85E" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <Path d="M20 45 C26 35 35 27 46 21" stroke="#3E6D37" strokeWidth="2.1" fill="none" strokeLinecap="round" />
      <Path d="M27 30 C32 32 38 31 42 27 C38 23 32 22 27 25 Z" fill="#DDEBCB" stroke={INK} strokeWidth="1.6" />
      <Path d="M28 39 C33 40 37 39 40 35 C36 32 31 32 28 35 Z" fill="#F7D06B" stroke={INK} strokeWidth="1.5" />
      <Path d="M15 50 C19 52 25 53 31 52" stroke="#B9D79D" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  );
}

function DungBall() {
  return (
    <>
      <Ellipse cx="32" cy="56" rx="20" ry="4" fill={INK} opacity="0.12" />
      <Circle cx="33" cy="35" r="22" fill="#9A6B3F" stroke={INK} strokeWidth="2.6" />
      <Path d="M18 26 C25 17 42 17 48 27" stroke="#C79B6B" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.65" />
      <Path d="M17 39 C25 34 43 34 50 40" stroke="#6C4427" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <Path d="M24 49 C31 45 38 45 44 49" stroke="#6C4427" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <Circle cx="45" cy="23" r="4" fill="#7A512F" />
      <Circle cx="21" cy="46" r="3.2" fill="#7A512F" />
      <Path d="M48 15 C52 10 56 9 59 12" stroke={INK} strokeWidth="1.7" fill="none" strokeLinecap="round" />
      <Path d="M50 18 C55 16 58 17 60 20" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </>
  );
}

function FruitMash() {
  return (
    <>
      <Bowl fill="#E68A6A" />
      <Path d="M16 32 C18 22 25 19 31 22 C38 18 48 23 49 32 C42 37 23 38 16 32 Z" fill="#E2684D" stroke={INK} strokeWidth="2.2" />
      <Circle cx="25" cy="28" r="4" fill="#B84831" />
      <Circle cx="36" cy="26" r="3.4" fill="#F7B07A" />
      <Circle cx="42" cy="31" r="2.7" fill="#B84831" />
      <Path d="M21 44 C27 47 38 47 44 43" stroke="#F8D4C7" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <Path d="M43 15 C46 8 53 8 55 14 C56 20 49 23 45 19" fill="#8CB65A" stroke={INK} strokeWidth="1.8" />
    </>
  );
}

function SugarDrop() {
  return (
    <>
      <Path d="M13 43 C21 39 43 39 51 43 C55 45 55 51 51 53 C43 57 21 57 13 53 C9 51 9 45 13 43 Z" fill="#F7D6A0" stroke={INK} strokeWidth="2.2" />
      <Path d="M21 37 C21 27 29 18 35 12 C43 21 47 31 45 39 C38 41 28 41 21 37 Z" fill="#E8B73D" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <Path d="M28 35 C29 27 33 22 36 19" stroke="#FFF1B8" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <Path d="M18 43 L48 43" stroke={INK} strokeWidth="1.4" opacity="0.45" />
      <Path d="M49 17 L51 11 M55 21 L60 18" stroke="#D98F19" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function SapDrop() {
  return (
    <>
      <Rect x="10" y="9" width="44" height="47" rx="9" fill="#C89B67" stroke={INK} strokeWidth="2.3" />
      <Path d="M17 14 C22 18 22 23 17 27 M27 12 C32 17 32 22 27 26" stroke="#8F673A" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      <Path d="M35 16 C35 25 45 31 45 41 C45 49 39 54 32 54 C25 54 19 49 19 41 C19 31 29 25 35 16 Z" fill="#E0A33B" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <Path d="M29 39 C29 35 32 32 35 30" stroke="#FFF1B8" strokeWidth="2.3" fill="none" strokeLinecap="round" />
      <Path d="M18 49 C24 52 38 52 45 48" stroke="#B97C2E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  );
}

function RestLeaf() {
  return (
    <>
      <Path d="M9 47 C8 28 22 12 53 12 C55 37 43 53 20 54 C14 54 10 52 9 47 Z" fill="#8AAE77" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <Path d="M16 47 C25 35 35 26 48 19" stroke="#4E7A4E" strokeWidth="2" fill="none" strokeLinecap="round" />
      <Path d="M21 33 C27 33 33 31 38 27" stroke="#DDEBCB" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <Path d="M28 43 C34 42 39 40 43 36" stroke="#DDEBCB" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <Path d="M34 18 H44 L40 25 H31 Z" fill="#FFF4DC" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
      <Path d="M43 34 C47 31 51 32 51 36 C51 40 47 42 44 40" fill="#FFF4DC" stroke={INK} strokeWidth="1.5" />
    </>
  );
}

const ICONS: Record<FoodId, React.ComponentType> = {
  aphid_mash: AphidMash,
  flower_nectar: FlowerNectar,
  leaf_wrap: LeafWrap,
  dung_ball: DungBall,
  fruit_mash: FruitMash,
  sugar_drop: SugarDrop,
  sap_drop: SapDrop,
  rest_leaf: RestLeaf,
};

export function FoodIcon({
  id,
  size = 40,
  title,
}: {
  id: FoodId;
  size?: number;
  title?: string;
}) {
  const Icon = ICONS[id];
  const { language } = useGameT();
  const food = localizeFood(language, FOOD_BY_ID[id]);
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      accessibilityLabel={title ?? food.name}
      accessibilityRole="image"
    >
      <Icon />
    </Svg>
  );
}
