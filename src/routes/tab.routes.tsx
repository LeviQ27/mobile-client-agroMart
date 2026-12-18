import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';

import Home from '../pages/Home';
import HomeNotificationsBell from '../components/HomeNotificationsBell';
import Search from '../pages/Search';
import Profile from '../pages/Profile';
import History from '../pages/History';
import Payments from '../pages/Payments';

const Tab = createBottomTabNavigator();

const TabRoutes: React.FC = () => (
  <Tab.Navigator
    initialRouteName="Home"
    screenOptions={{ headerShown: false }}
    // @ts-ignore
    tabBarOptions={{
      activeTintColor: '#00AA95',
      inactiveTintColor: '#292929',
      showLabel: false,
    }}
  >
    <Tab.Screen
      name="Home"
      component={Home}
      options={({ navigation }) => ({
        headerShown: true,
        title: 'Home',
        headerTitleAlign: 'left',
        headerRight: () => <HomeNotificationsBell onPress={() => navigation.getParent()?.navigate('Notifications')} />,
        tabBarIcon: ({ color, size }) => (
          <Feather name="home" size={size} color={color} />
        ),
      })}
    />
    <Tab.Screen
      name="Search"
      component={Search}
      options={{
        tabBarIcon: ({ color, size }) => (
          <Feather name="search" size={size} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="Profile"
      component={Profile}
      options={{
        tabBarIcon: ({ color, size }) => (
          <Feather name="user" size={size} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="Payments"
      component={Payments}
      options={{
        tabBarIcon: ({ color, size }) => (
          <Feather name="credit-card" size={size} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="History"
      component={History}
      options={{
        tabBarIcon: ({ color, size }) => (
          <Feather name="list" size={size} color={color} />
        ),
      }}
    />
  </Tab.Navigator>
);

export default TabRoutes;
