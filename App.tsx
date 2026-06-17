import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as NavigationBar from 'expo-navigation-bar';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppNavigator from './src/navigation/AppNavigator';
import { ScoreProvider } from './src/context/ScoreContext';
import { ThemeProvider } from './src/context/ThemeContext';
import { TaskProvider } from './src/context/TaskContext';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function App() {
  const [initialRoute, setInitialRoute] = useState<'Login' | 'Welcome' | 'Main' | null>(null);

  useEffect(() => {
    NavigationBar.setVisibilityAsync("hidden");

    async function checkFirstLaunch() {
      try {
        const hasLoggedIn = await AsyncStorage.getItem('@hasLoggedIn');
        if (!hasLoggedIn) {
          setInitialRoute('Login');
          return;
        }
        
        const username = await AsyncStorage.getItem('@username');
        if (!username) {
          setInitialRoute('Welcome');
        } else {
          setInitialRoute('Main');
        }
      } catch (e) {
        setInitialRoute('Login');
      }
    }
    checkFirstLaunch();
  }, []);

  if (!initialRoute) return null;

  return (
    <ThemeProvider>
      <ScoreProvider>
        <TaskProvider>
          <SafeAreaProvider>
            <StatusBar style="auto" />
            <NavigationContainer>
              <AppNavigator initialRoute={initialRoute} />
            </NavigationContainer>
          </SafeAreaProvider>
        </TaskProvider>
      </ScoreProvider>
    </ThemeProvider>
  );
}
