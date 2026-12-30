import type { NavigatorScreenParams } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { LegalDocumentKind } from '../lib/legalContent';

export type TabParamList = {
  Home: undefined;
  Collection: undefined;
  Scan: undefined;
  Map: { focusId?: string } | undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Species: { id: string };
  Stickers: undefined;
  Bar: undefined;
  Legal: { document: LegalDocumentKind };
};

export type RootNavigation = NativeStackNavigationProp<RootStackParamList>;

export type TabScreenNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;
