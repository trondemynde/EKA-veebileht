import React from 'react';
import {
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TabBar } from './TabBar';
import { HomeScreen } from '../screens/HomeScreen';
import { CollectionScreen } from '../screens/CollectionScreen';
import { ScanScreen } from '../screens/ScanScreen';
import { MapScreen } from '../screens/MapScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SpeciesScreen } from '../screens/SpeciesScreen';
import { StickersScreen } from '../screens/StickersScreen';
import { BarScreen } from '../screens/BarScreen';
import { AdminScreen } from '../screens/AdminScreen';
import { colors } from '../theme';
import { useT } from '../i18n';
import { useAuthStore } from '../lib/authStore';
import type { RootStackParamList, TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const theme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.forest,
    background: colors.paper,
    card: colors.card,
    text: colors.ink,
    border: colors.line,
    notification: colors.red,
  },
};

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        lazy: true,
        sceneStyle: { backgroundColor: colors.paper },
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Collection" component={CollectionScreen} />
      <Tab.Screen name="Scan" component={ScanScreen} />
      <Tab.Screen name="Map" component={MapScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const t = useT();
  const isAdmin = useAuthStore((state) => state.user?.isAdmin === true);
  return (
    <NavigationContainer
      theme={theme}
      documentTitle={{ enabled: true, formatter: () => t('app.name') }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.paper },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Tabs" component={MainTabs} />
        <Stack.Screen name="Species" component={SpeciesScreen} />
        <Stack.Screen name="Stickers" component={StickersScreen} />
        <Stack.Screen
          name="Bar"
          component={BarScreen}
          options={{ animation: 'fade', gestureEnabled: false }}
        />
        {isAdmin ? (
          <Stack.Screen
            name="Admin"
            component={AdminScreen}
            options={{ animation: 'slide_from_right' }}
          />
        ) : null}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
