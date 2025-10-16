/**
 * 主应用入口
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';

// 屏幕组件
import HomeScreen from './screens/HomeScreen';
import TracksScreen from './screens/TracksScreen';
import TrackDetailScreen from './screens/TrackDetailScreen';
import SettingsScreen from './screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// 轨迹列表导航栈
const TracksStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="TracksList"
        component={TracksScreen}
        options={{ title: '轨迹列表' }}
      />
      <Stack.Screen
        name="TrackDetail"
        component={TrackDetailScreen}
        options={{ title: '轨迹详情' }}
      />
    </Stack.Navigator>
  );
};

// 底部标签导航
const App: React.FC = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: string;

            if (route.name === 'Home') {
              iconName = 'explore';
            } else if (route.name === 'Tracks') {
              iconName = 'list';
            } else if (route.name === 'Settings') {
              iconName = 'settings';
            } else {
              iconName = 'circle';
            }

            return <Icon name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#2196F3',
          tabBarInactiveTintColor: '#999',
          tabBarStyle: {
            backgroundColor: '#fff',
            borderTopWidth: 1,
            borderTopColor: '#e0e0e0',
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '500',
          },
        })}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: '记录', headerShown: false }}
        />
        <Tab.Screen
          name="Tracks"
          component={TracksStack}
          options={{ title: '轨迹', headerShown: false }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: '设置' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export default App;

