import React from 'react';
import { DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TabBar } from './TabBar';
import { CounterScreen } from '../screens/CounterScreen';
import { UpgradesScreen } from '../screens/UpgradesScreen';
import { JournalScreen } from '../screens/JournalScreen';
import { colors } from '../theme';
import type { TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

const theme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.leafDeep,
    background: colors.cream,
    card: colors.paper,
    text: colors.cocoa,
    border: colors.line,
    notification: colors.coral,
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer
      theme={theme}
      documentTitle={{ enabled: true, formatter: () => 'Bug Snack Bar' }}
    >
      <Tab.Navigator
        tabBar={(props) => <TabBar {...props} />}
        backBehavior="history"
        screenOptions={{
          headerShown: false,
          lazy: true,
          sceneStyle: { backgroundColor: colors.cream },
        }}
      >
        <Tab.Screen name="Counter" component={CounterScreen} />
        <Tab.Screen name="Upgrades" component={UpgradesScreen} />
        <Tab.Screen name="Journal" component={JournalScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
