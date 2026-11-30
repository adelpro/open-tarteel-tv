import type { ReactNode } from 'react';
import { useTVEventHandler } from 'react-native';

import {
  createNavigationContainerRef,
  LinkingOptions,
  NavigationContainer,
  useIsFocused,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import {
  DefaultFocus,
  SpatialNavigation,
  SpatialNavigationRoot,
} from 'react-tv-space-navigation';

import {
  LINKING_PREFIXES,
  parseReciterIdParam,
  parseSurahIdParam,
} from './deep-link';
import { useSettings } from '../context/settings.context';
import AboutScreen from '../screens/about-screen';
import BrowseScreen from '../screens/browse-screen';
import FavoritesScreen from '../screens/favorites-screen';
import HomeScreen from '../screens/home-screen';
import MoreScreen from '../screens/more-screen';
import PlayerScreen from '../screens/player-screen';
import PrivacyScreen from '../screens/privacy-screen';
import SettingsScreen from '../screens/settings-screen';

const Stack = createNativeStackNavigator();

const navigationRef = createNavigationContainerRef();

type TVKey =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'enter'
  | 'long_enter'
  | '*'
  | null;
let onTvEvent: ((key: TVKey) => void) | null = null;

SpatialNavigation.configureRemoteControl({
  remoteControlSubscriber: (callback) => {
    onTvEvent = callback;
    return {
      // Only clear the callback this subscriber installed. A screen mounting
      // after this one may already own it; the stock unsubscriber nulls it
      // unconditionally and kills remote input for the new screen.
      remove: () => {
        if (onTvEvent === callback) {
          onTvEvent = null;
        }
      },
    };
  },
  remoteControlUnsubscriber: (subscriber) => {
    subscriber.remove();
  },
});

const linking: LinkingOptions<any> = {
  prefixes: LINKING_PREFIXES,
  config: {
    screens: {
      Home: 'home',
      Browse: {
        path: 'search/:q?/:riwaya?',
        parse: {
          q: (s: string) => s || '',
          riwaya: (s: string) => s || undefined,
        },
      },
      Player: {
        path: 'player/:reciterId?/:surahId?',
        parse: {
          reciterId: parseReciterIdParam,
          surahId: parseSurahIdParam,
        },
      },
      About: 'about',
      Privacy: 'privacy',
      Settings: 'settings',
    },
  },
};

/**
 * Each stacked screen gets its own root. Only the focused screen's root handles
 * the remote, so hidden screens can never keep or steal focus.
 */
function FocusRoot({ children }: { children: ReactNode }) {
  const isFocused = useIsFocused();
  return (
    <SpatialNavigationRoot isActive={isFocused}>
      <DefaultFocus>{children}</DefaultFocus>
    </SpatialNavigationRoot>
  );
}

const HomeWithFocus = () => (
  <FocusRoot>
    <HomeScreen />
  </FocusRoot>
);
const BrowseWithFocus = () => (
  <FocusRoot>
    <BrowseScreen />
  </FocusRoot>
);
const FavoritesWithFocus = () => (
  <FocusRoot>
    <FavoritesScreen />
  </FocusRoot>
);
const PlayerWithFocus = () => (
  <FocusRoot>
    <PlayerScreen />
  </FocusRoot>
);
const MoreWithFocus = () => (
  <FocusRoot>
    <MoreScreen />
  </FocusRoot>
);
const AboutWithFocus = () => (
  <FocusRoot>
    <AboutScreen />
  </FocusRoot>
);
const PrivacyWithFocus = () => (
  <FocusRoot>
    <PrivacyScreen />
  </FocusRoot>
);
const SettingsWithFocus = () => (
  <FocusRoot>
    <SettingsScreen />
  </FocusRoot>
);

export default function AppNavigator() {
  const { t, i18n } = useTranslation();

  const isRTL = i18n.language === 'ar';
  const { isDark } = useSettings();
  useTVEventHandler((evt: any) => {
    const type = evt?.eventType as string | undefined;
    const cb = onTvEvent;
    if (!cb || !type) return;
    switch (type) {
      case 'up':
        cb('up');
        break;
      case 'down':
        cb('down');
        break;
      case 'left':
        if (isRTL) {
          cb('right');
        } else {
          cb('left');
        }
        break;
      case 'right':
        if (isRTL) {
          cb('left');
        } else {
          cb('right');
        }
        break;
      case 'select':
      case 'playPause':
      case 'enter':
        cb('enter');
        break;
      default:
        break;
    }
  });

  return (
    <NavigationContainer ref={navigationRef} linking={linking}>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: isDark ? '#000' : '#fff' },
          headerTintColor: isDark ? '#fff' : '#111',
          headerTitleStyle: { fontWeight: 'bold' },
          gestureEnabled: false,
          animation: 'fade',
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeWithFocus}
          options={{ title: t('app_name'), headerShown: false }}
        />
        <Stack.Screen
          name="Search"
          component={HomeWithFocus}
          options={{ title: t('search_title'), headerShown: false }}
        />
        <Stack.Screen
          name="Browse"
          component={BrowseWithFocus}
          options={{ title: t('search_title') }}
        />
        <Stack.Screen
          name="Favorites"
          component={FavoritesWithFocus}
          options={{ title: t('favorites'), headerShown: false }}
        />
        <Stack.Screen
          name="Player"
          component={PlayerWithFocus}
          options={{ title: t('quran_player') }}
        />
        <Stack.Screen
          name="More"
          component={MoreWithFocus}
          options={{ title: t('more') }}
        />
        <Stack.Screen
          name="About"
          component={AboutWithFocus}
          options={{ title: t('about.about_title') }}
        />
        <Stack.Screen
          name="Privacy"
          component={PrivacyWithFocus}
          options={{ title: t('privacy.title') }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsWithFocus}
          options={{ title: t('settings') }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
