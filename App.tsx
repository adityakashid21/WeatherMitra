/**
 * WeatherMitra - Your Personal Weather Companion
 * Professional Weather App with Clean UI
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './theme';
import { WeatherProvider } from './contexts/WeatherContext';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HomeScreen } from './screens/HomeScreen';
import { DetailsScreen } from './screens/DetailsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type RootStackParamList = {
  Welcome: undefined;
  Home: undefined;
  Details: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function App() {
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const hasOnboarded = await AsyncStorage.getItem('HAS_ONBOARDED');
        setInitialRoute(hasOnboarded === 'true' ? 'Home' : 'Welcome');
      } catch {
        setInitialRoute('Welcome');
      }
    })();
  }, []);

  if (!initialRoute) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <WeatherProvider>
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName={initialRoute}
              screenOptions={{
                headerShown: false,
              }}
            >
              <Stack.Screen name="Welcome" component={WelcomeScreen} />
              <Stack.Screen 
                name="Home" 
                component={HomeScreen} 
                options={{
                  animation: 'fade',
                }}
              />
              <Stack.Screen 
                name="Details" 
                component={DetailsScreen} 
                options={{
                  animation: 'slide_from_right',
                }}
              />
              <Stack.Screen 
                name="Settings" 
                component={SettingsScreen} 
                options={{
                  animation: 'slide_from_bottom',
                }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </WeatherProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
