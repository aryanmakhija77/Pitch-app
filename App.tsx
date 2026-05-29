import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppProvider } from './src/store/AppContext';
import { BottomTabNavigator } from './src/navigation/BottomTabNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <BottomTabNavigator />
          <StatusBar style="light" backgroundColor="#0a0a0a" />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
