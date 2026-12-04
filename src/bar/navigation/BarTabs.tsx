import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TabBar } from './TabBar';
import { CounterScreen } from '../screens/CounterScreen';
import { UpgradesScreen } from '../screens/UpgradesScreen';
import { JournalScreen } from '../screens/JournalScreen';
import { colors } from '../theme';
import type { BarTabParamList } from './types';

const Tab = createBottomTabNavigator<BarTabParamList>();

export function BarTabs() {
  return (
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
  );
}
