import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import useLayout from '../utils/useLayout';
import { colors } from '../utils/theme';
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import GameScreen from '../screens/GameScreen';
import CharactersScreen from '../screens/CharactersScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const tabs = [
  { name: 'Home', component: HomeScreen, icon: 'home' },
  { name: 'Characters', component: CharactersScreen, icon: 'happy' },
  { name: 'Leaderboard', component: LeaderboardScreen, icon: 'trophy' },
  { name: 'History', component: HistoryScreen, icon: 'time' },
  { name: 'Profile', component: ProfileScreen, icon: 'person' },
  { name: 'Settings', component: SettingsScreen, icon: 'settings' },
];

// Bottom tabs on phones/tablets, side menu on laptops and desktops
function MainTabs() {
  const { isWide } = useLayout();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarPosition: isWide ? 'left' : 'bottom',
        tabBarActiveTintColor: colors.primaryDark,
        tabBarLabelPosition: isWide ? 'below-icon' : undefined,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={tabs.find((t) => t.name === route.name).icon} size={size} color={color} />
        ),
      })}
    >
      {tabs.map((t) => <Tab.Screen key={t.name} name={t.name} component={t.component} />)}
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();
  const [splashDone, setSplashDone] = useState(false);

  // Show the splash screen for at least 1.5 seconds
  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (loading || !splashDone) return <SplashScreen />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Game" component={GameScreen} options={{ gestureEnabled: false }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
