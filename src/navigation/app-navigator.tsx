import { type ReactNode, useCallback } from 'react';
import { StyleSheet, useTVEventHandler, View } from 'react-native';

import {
  createNavigationContainerRef,
  LinkingOptions,
  NavigationContainer,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import {
  DefaultFocus,
  SpatialNavigation,
  SpatialNavigationRoot,
  SpatialNavigationView,
} from 'react-tv-space-navigation';

import {
  LINKING_PREFIXES,
  parseReciterIdParam,
  parseSurahIdParam,
} from './deep-link';
import NavigationRail, {
  type RailDestination,
} from '../components/navigation-rail';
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

const shellStyles = StyleSheet.create({
  ltr: { flex: 1, flexDirection: 'row', direction: 'ltr' },
  rtl: { flex: 1, flexDirection: 'row', direction: 'rtl' },
  content: { flex: 1, minWidth: 0 },
});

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

function RailScreen({
  activeRoute,
  children,
}: {
  activeRoute: RailDestination;
  children: ReactNode;
}) {
  const isFocused = useIsFocused();
  const navigation = useNavigation<any>();
  const { isDark } = useSettings();
  const { i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';

  const handleNavigate = useCallback(
    (route: RailDestination) => {
      if (route !== activeRoute) {
        navigation.navigate(route);
      }
    },
    [activeRoute, navigation],
  );

  return (
    <SpatialNavigationRoot isActive={isFocused}>
      <SpatialNavigationView
        direction="horizontal"
        style={isRTL ? shellStyles.rtl : shellStyles.ltr}
      >
        <NavigationRail
          activeRoute={activeRoute}
          isDark={isDark}
          isRTL={isRTL}
          onNavigate={handleNavigate}
        />
        <View style={shellStyles.content}>
          <DefaultFocus>{children}</DefaultFocus>
        </View>
      </SpatialNavigationView>
    </SpatialNavigationRoot>
  );
}

const HomeWithFocus = () => (
  <RailScreen activeRoute="Home">
    <HomeScreen />
  </RailScreen>
);
const BrowseWithFocus = () => (
  <RailScreen activeRoute="Browse">
    <BrowseScreen />
  </RailScreen>
);
const FavoritesWithFocus = () => (
  <RailScreen activeRoute="Favorites">
    <FavoritesScreen />
  </RailScreen>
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
  <RailScreen activeRoute="Settings">
    <SettingsScreen />
  </RailScreen>
);

export default function AppNavigator() {
  const { t, i18n } = useTranslation();

  const isRTL = i18n.dir() === 'rtl';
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
          headerShown: false,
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
          options={{ title: t('app_name') }}
        />
        <Stack.Screen
          name="Search"
          component={HomeWithFocus}
          options={{ title: t('search_title') }}
        />
        <Stack.Screen
          name="Browse"
          component={BrowseWithFocus}
          options={{ title: t('search_title') }}
        />
        <Stack.Screen
          name="Favorites"
          component={FavoritesWithFocus}
          options={{ title: t('favorites') }}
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
