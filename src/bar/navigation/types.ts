import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

export type TabParamList = {
  Counter: undefined;
  Upgrades: undefined;
  Journal: undefined;
};

export type BarTabParamList = TabParamList;

export type TabScreenNavigation = BottomTabNavigationProp<TabParamList>;
