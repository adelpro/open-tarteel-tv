//Must be the first import

import React, { useCallback } from 'react';
import { View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { I18nextProvider } from 'react-i18next';

import { FavoritesProvider } from './src/context/favorites.context';
import { RecentlyPlayedProvider } from './src/context/recently-played.context';
import { SettingsProvider } from './src/context/settings.context';
import i18n from './src/i18n';
import AppNavigator from './src/navigation/app-navigator';

// Instruct SplashScreen not to hide yet, we want to do this manually
SplashScreen.preventAutoHideAsync().catch(() => {
  /* reloading the app might trigger some race conditions, ignore them */
});

// Add fade animation to splash screen
SplashScreen.setOptions({ fade: true, duration: 1000 });

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
    'IBMPlexSansArabic-Regular': require('./assets/fonts/IBMPlexSansArabic-Regular.ttf'),
    'IBMPlexSansArabic-SemiBold': require('./assets/fonts/IBMPlexSansArabic-SemiBold.ttf'),
    'IBMPlexSansArabic-Bold': require('./assets/fonts/IBMPlexSansArabic-Bold.ttf'),
    'Amiri-Regular': require('./assets/fonts/Amiri-Regular.ttf'),
    'Amiri-Bold': require('./assets/fonts/Amiri-Bold.ttf'),
  });

  const appIsReady = fontsLoaded || Boolean(fontError);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <I18nextProvider i18n={i18n}>
      <FavoritesProvider>
        <RecentlyPlayedProvider>
          <SettingsProvider>
            <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
              <StatusBar style="light" />
              <AppNavigator />
            </View>
          </SettingsProvider>
        </RecentlyPlayedProvider>
      </FavoritesProvider>
    </I18nextProvider>
  );
}
