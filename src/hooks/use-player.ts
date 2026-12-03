import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { RouteProp, useRoute } from '@react-navigation/native';
import { type AudioPlayer, type AudioStatus, useAudioPlayer } from 'expo-audio';
import { useTranslation } from 'react-i18next';

import { SURAHS } from '../constants/surahs';
import { useSettings } from '../context/settings.context';
import { findReciterById, getReciterPlaylist } from '../services/api';
import {
  cacheAudio,
  getCachedAudioPath,
  preFetchAudio,
} from '../services/audio-cache';
import { Reciter, Surah } from '../types';
import {
  getNextPlaybackSpeed,
  type PlaybackSpeed,
} from '../utils/playback-speed';
import { resolveAutoplay } from '../utils/player-autoplay';

function applyPlaybackRate(audioPlayer: AudioPlayer, rate: PlaybackSpeed) {
  try {
    audioPlayer.setPlaybackRate(rate, 'high');
  } catch {
    // Some native backends reject rate changes before an item is loaded.
  }
}

type PlayerScreenRouteProp = RouteProp<
  { PlayerScreen: { reciter?: Reciter; reciterId?: number; surahId?: number } },
  'PlayerScreen'
>;

/**
 * Everything the player UI needs that is NOT tied to the playback position.
 *
 * The object identity is stable across progress ticks, so `memo(Player)` and
 * `memo(Playlist)` can bail out instead of re-rendering on every status tick.
 */
export type PlayerCoreState = {
  /** Stable `expo-audio` instance, consumed by `PlayerProgress`. */
  audioPlayer: AudioPlayer;
  playlistData: Surah[];
  reciter: Reciter | null;
  selectedSurah: number | null;
  isPlaying: boolean;
  repeat: boolean;
  playbackRate: PlaybackSpeed;
  playlistLoading: boolean;
  playlistError: boolean;
  retryLoadPlaylist: () => void;
  handleSurahPress: (
    surahId: number,
    reciterOverride?: Reciter | null,
  ) => Promise<void>;
  handlePlayPause: () => void;
  handlePrevious: () => void;
  handleNext: () => void;
  handleToggleRepeat: () => void;
  handleCycleSpeed: () => void;
  setReciter: Dispatch<SetStateAction<Reciter | null>>;
  handleSeekBackward: (seconds?: number) => void;
  handleSeekForward: (seconds?: number) => void;
};

export function usePlayer() {
  const route = useRoute<PlayerScreenRouteProp>();
  const routeReciterId = route.params?.reciterId;
  const explicitSurahId = route.params?.surahId ?? null;
  const { i18n } = useTranslation();
  const { defaultPlaybackSpeed } = useSettings();
  const lang: 'ar' | 'en' = i18n.language === 'ar' ? 'ar' : 'en';
  const player = useAudioPlayer();
  const [isPlaying, setIsPlaying] = useState(false);
  const didJustFinishRef = useRef(false);

  const [reciter, setReciter] = useState<Reciter | null>(
    route.params?.reciter ?? null,
  );
  // Eager default keeps the highlighted surah non-null on the first render,
  // so the playlist's legacy "start surah 1" fallback cannot race the deep link.
  const [selectedSurah, setSelectedSurah] = useState<number | null>(
    explicitSurahId ?? SURAHS[0].id,
  );
  const [repeat, setRepeat] = useState(false);
  const [playbackRate, setPlaybackRate] =
    useState<PlaybackSpeed>(defaultPlaybackSpeed);
  const playbackRateRef = useRef<PlaybackSpeed>(defaultPlaybackSpeed);
  useEffect(() => {
    playbackRateRef.current = playbackRate;
  }, [playbackRate]);
  const [playlistLoading, setPlaylistLoading] = useState(false);
  const [playlistError, setPlaylistError] = useState(false);
  const [playlistRetry, setPlaylistRetry] = useState(0);

  const currentUrlRef = useRef<string | null>(null);
  const onPlaybackEndRef = useRef<(() => void) | null>(null);
  // Reciters whose playlist was already attempted, so an empty/errored result
  // does not retrigger the lazy load on every render.
  const playlistAttemptedRef = useRef<Set<string>>(new Set());
  // Reciters whose initial autoplay was already attempted: at most one attempt
  // per reciter visit, and never before the (possibly lazy) playlist resolves.
  const autoPlayAttemptedRef = useRef<Set<string>>(new Set());

  const playlistData: Surah[] = useMemo(
    () => SURAHS.slice().sort((a, b) => a.id - b.id),
    [],
  );

  // In-app navigation supplies the reciter object; a deep link only supplies
  // its id, so resolve that id from the cached catalog (or a fresh fetch).
  useEffect(() => {
    if (reciter || routeReciterId == null) return;
    let cancelled = false;

    findReciterById(routeReciterId, lang)
      .then((found) => {
        if (!cancelled && found) setReciter(found);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [reciter, routeReciterId, lang]);

  // Lazy-load playlists (audio URLs) on first open for sources that need it.
  // Other sources ship their playlist with the reciter metadata.
  useEffect(() => {
    if (!reciter) return;
    if (reciter.moshaf.playlist.length > 0) return;
    if (playlistAttemptedRef.current.has(reciter.id)) return;

    playlistAttemptedRef.current.add(reciter.id);
    let cancelled = false;
    setPlaylistLoading(true);
    setPlaylistError(false);

    getReciterPlaylist(reciter.source, reciter, lang)
      .then((playlist) => {
        if (cancelled || !playlist) return;
        setReciter((prev) =>
          prev ? { ...prev, moshaf: { ...prev.moshaf, playlist } } : prev,
        );
      })
      .catch(() => {
        if (!cancelled) setPlaylistError(true);
      })
      .finally(() => {
        if (!cancelled) setPlaylistLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reciter, playlistRetry, lang]);

  const retryLoadPlaylist = useCallback(() => {
    if (reciter) {
      playlistAttemptedRef.current.delete(reciter.id);
    }
    setPlaylistRetry((prev) => prev + 1);
  }, [reciter]);

  const handleSurahPress = useCallback(
    async (surahId: number, reciterOverride?: Reciter | null) => {
      const effectiveReciter = reciterOverride ?? reciter;
      if (!effectiveReciter) return;

      setSelectedSurah(surahId);

      const playlistItem = effectiveReciter.moshaf.playlist.find(
        (item) => parseInt(item.surahId, 10) === surahId,
      );

      if (!playlistItem) return;

      const remoteUrl = playlistItem.link;
      const cachedPath = await getCachedAudioPath(
        effectiveReciter.id.toString(),
        surahId,
      );

      const audioToPlay = cachedPath ?? remoteUrl;

      if (currentUrlRef.current === audioToPlay && player.playing) {
        return;
      }

      try {
        didJustFinishRef.current = false;
        player.replace({ uri: audioToPlay });
        currentUrlRef.current = audioToPlay;
        player.play();
        applyPlaybackRate(player, playbackRateRef.current);

        if (!cachedPath) {
          cacheAudio(effectiveReciter.id.toString(), surahId, remoteUrl).catch(
            () => {},
          );
        }

        preFetchAudio(
          effectiveReciter.id.toString(),
          effectiveReciter.moshaf.playlist,
          surahId,
        );
      } catch {}
    },
    [reciter, player],
  );

  // Start the chosen surah once per reciter visit, only when the playlist is
  // actually available (a lazy playlist may still be loading on first open).
  useEffect(() => {
    if (!reciter || autoPlayAttemptedRef.current.has(reciter.id)) return;

    const { shouldPlay, surahId } = resolveAutoplay({
      reciterId: reciter.id,
      selectedSurah,
      explicitSurahId,
      playlist: reciter.moshaf.playlist,
      playlistLoading,
      alreadyAttempted: autoPlayAttemptedRef.current.has(reciter.id),
    });

    if (!shouldPlay || surahId === null) return;

    autoPlayAttemptedRef.current.add(reciter.id);
    setSelectedSurah(surahId);
    handleSurahPress(surahId);
  }, [
    reciter,
    selectedSurah,
    explicitSurahId,
    playlistLoading,
    handleSurahPress,
  ]);

  const handlePlayPause = useCallback(() => {
    if (!selectedSurah) return;

    if (!currentUrlRef.current) {
      handleSurahPress(selectedSurah);
      return;
    }

    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  }, [selectedSurah, player, handleSurahPress]);

  const handlePrevious = useCallback(() => {
    if (!selectedSurah) return;
    const index = playlistData.findIndex((s) => s.id === selectedSurah);
    if (index > 0) handleSurahPress(playlistData[index - 1].id);
  }, [selectedSurah, playlistData, handleSurahPress]);

  const handleNext = useCallback(() => {
    if (!selectedSurah) return;
    const index = playlistData.findIndex((s) => s.id === selectedSurah);
    if (index < playlistData.length - 1) {
      handleSurahPress(playlistData[index + 1].id);
    }
  }, [selectedSurah, playlistData, handleSurahPress]);

  const handleSeekForward = useCallback(
    (seconds: number = 10) => {
      if (!currentUrlRef.current) return;
      const next = Math.min(player.currentTime + seconds, player.duration);
      player.seekTo(next);
    },
    [player],
  );

  const handleSeekBackward = useCallback(
    (seconds: number = 10) => {
      if (!currentUrlRef.current) return;
      const prev = Math.max(player.currentTime - seconds, 0);
      player.seekTo(prev);
    },
    [player],
  );

  useEffect(() => {
    onPlaybackEndRef.current = () => {
      if (repeat && selectedSurah) {
        didJustFinishRef.current = false;
        player.seekTo(0);
        player.play();
      } else {
        handleNext();
      }
    };
  }, [repeat, selectedSurah, handleNext, player]);

  // Subscribe directly to discrete playback transitions and track completion so
  // periodic `currentTime` ticks only re-render `PlayerProgress`, never `PlayerScreen`.
  useEffect(() => {
    const subscription = player.addListener(
      'playbackStatusUpdate',
      (status: AudioStatus) => {
        setIsPlaying((prev) =>
          prev === status.playing ? prev : status.playing,
        );
        const wasFinished = didJustFinishRef.current;
        didJustFinishRef.current = status.didJustFinish;
        if (status.didJustFinish && !wasFinished) {
          onPlaybackEndRef.current?.();
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [player]);

  const handleToggleRepeat = useCallback(() => setRepeat((prev) => !prev), []);

  const handleCycleSpeed = useCallback(() => {
    const next = getNextPlaybackSpeed(playbackRateRef.current);
    playbackRateRef.current = next;
    setPlaybackRate(next);
    applyPlaybackRate(player, next);
  }, [player]);

  // `position` and `duration` change on every audio status tick, so they are
  // kept out of `core`: the memo below keeps its identity across those ticks
  // and the memoized player/playlist components can skip re-rendering.
  const core = useMemo<PlayerCoreState>(
    () => ({
      audioPlayer: player,
      playlistData,
      reciter,
      selectedSurah,
      isPlaying,
      repeat,
      playbackRate,
      playlistLoading,
      playlistError,
      retryLoadPlaylist,
      handleSurahPress,
      handlePlayPause,
      handlePrevious,
      handleNext,
      handleToggleRepeat,
      handleCycleSpeed,
      setReciter,
      handleSeekBackward,
      handleSeekForward,
    }),
    [
      player,
      playlistData,
      reciter,
      selectedSurah,
      isPlaying,
      repeat,
      playbackRate,
      playlistLoading,
      playlistError,
      retryLoadPlaylist,
      handleSurahPress,
      handlePlayPause,
      handlePrevious,
      handleNext,
      handleToggleRepeat,
      handleCycleSpeed,
      setReciter,
      handleSeekBackward,
      handleSeekForward,
    ],
  );

  return {
    core,
    playlistData,
    reciter,
    selectedSurah,
    isPlaying,
    repeat,
    playbackRate,
    playlistLoading,
    playlistError,
    retryLoadPlaylist,
    handleSurahPress,
    handlePlayPause,
    handlePrevious,
    handleNext,
    handleToggleRepeat,
    handleCycleSpeed,
    setReciter,
    handleSeekBackward,
    handleSeekForward,
  };
}

export type PlayerState = ReturnType<typeof usePlayer>;
