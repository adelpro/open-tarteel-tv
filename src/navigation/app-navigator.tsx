import { useTVEventHandler } from 'react-native';

import {
  createNavigationContainerRef,
  LinkingOptions,
  NavigationContainer,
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
      remove: () => {
        onTvEvent = null;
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
    <SpatialNavigationRoot>
      <DefaultFocus>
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
              component={HomeScreen}
              options={{ title: t('app_name'), headerShown: false }}
            />
            <Stack.Screen
              name="Search"
              component={HomeScreen}
              options={{ title: t('search_title'), headerShown: false }}
            />
            <Stack.Screen
              name="Browse"
              component={BrowseScreen}
              options={{ title: t('search_title') }}
            />
            <Stack.Screen
              name="Favorites"
              component={FavoritesScreen}
              options={{ title: t('favorites'), headerShown: false }}
            />
            <Stack.Screen
              name="Player"
              component={PlayerScreen}
              options={{ title: t('quran_player') }}
            />
            <Stack.Screen
              name="More"
              component={MoreScreen}
              options={{ title: t('more') }}
            />
            <Stack.Screen
              name="About"
              component={AboutScreen}
              options={{ title: t('about.about_title') }}
            />
            <Stack.Screen
              name="Privacy"
              component={PrivacyScreen}
              options={{ title: t('privacy.title') }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ title: t('settings') }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </DefaultFocus>
    </SpatialNavigationRoot>
  );
}
