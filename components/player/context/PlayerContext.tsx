import * as React from "react";
import { useDashPlayer } from "../hooks/useDashPlayer";
import { usePlayerKeybinds } from "../hooks/usePlayerKeybinds";
import {
  MediaType,
  PlayerSettings,
  TrackData,
  Chapter,
  BaseMedia,
  Episode,
  LiveStream,
  Season,
  VideoPlayerProps,
} from "../types";

interface PlayerContextType {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  type: MediaType;
  currentMedia: BaseMedia | Episode | LiveStream | undefined;
  title: string;
  isPlaying: boolean;
  isPaused: boolean;
  isEnded: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  buffered: number;
  volume: number;
  isMuted: boolean;
  isFullscreen: boolean;
  audioTracks: TrackData[];
  currentAudioIndex: number;
  textTracks: TrackData[];
  currentTextIndex: number;
  secondaryTextIndex: number;
  subtitleText: string | null;
  secondarySubtitleText: string | null;
  showControls: boolean;
  isIdleOverlayVisible: boolean;
  activeMenu: "episodes" | "languages" | "settings" | null;
  settings: PlayerSettings;
  activeChapter: Chapter | undefined;

  // Volume State
  isVolumeExpanded: boolean;

  seasons?: Season[];
  currentSeasonIndex: number;
  currentEpisodeIndex: number;

  actions: {
    togglePlay: () => void;
    seek: (time: number) => void;
    seekRelative: (seconds: number) => void;
    setVolume: (vol: number) => void;
    toggleMute: () => void;
    toggleFullscreen: () => void;
    setAudioTrack: (index: number) => void;
    setTextTrack: (index: number) => void;
    setSecondaryTextTrack: (index: number) => void;
    updateSettings: (s: PlayerSettings) => void;
    setActiveMenu: (menu: "episodes" | "languages" | "settings" | null) => void;
    triggerActivity: () => void;
    nextEpisode: () => void;
    loadEpisode: (seasonIdx: number, episodeIdx: number) => void;
    setVolumeExpanded: (expanded: boolean) => void;
  };
}

export const PlayerContext = React.createContext<PlayerContextType | null>(
  null
);

// Define type for window with webkitAudioContext
interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

export function PlayerProvider({
  children,
  ...props
}: VideoPlayerProps & { children: React.ReactNode }) {
  const isSeries = props.type === "series";

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const controlsTimeout = React.useRef<NodeJS.Timeout | null>(null);
  const idleTimeout = React.useRef<NodeJS.Timeout | null>(null);

  // Audio Context Refs for Boost
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const gainNodeRef = React.useRef<GainNode | null>(null);
  const sourceNodeRef = React.useRef<MediaElementAudioSourceNode | null>(null);

  const [currentSeasonIndex, setCurrentSeasonIndex] = React.useState(
    props.type === "series" ? props.initialSeasonIndex || 0 : 0
  );
  const [currentEpisodeIndex, setCurrentEpisodeIndex] = React.useState(
    props.type === "series" ? props.initialEpisodeIndex || 0 : 0
  );

  const [userIntentShowControls, setUserIntentShowControls] =
    React.useState(true);
  const [isIdleOverlayVisible, setIsIdleOverlayVisible] = React.useState(false);
  const [activeMenu, setActiveMenu] = React.useState<
    "episodes" | "languages" | "settings" | null
  >(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const [isVolumeExpanded, setVolumeExpanded] = React.useState(false);

  // Initial Settings
  const [settings, setSettings] = React.useState<PlayerSettings>(() => {
    return {
      subtitles: {
        textSize: 100,
        textColor: "#ffffff",
        backgroundOpacity: 0.75,
        timeOffset: 0,
      },
      audio: {
        volumeBoost: 1,
      },
      animationsEnabled: true,
      playbackSpeed: 1,
    };
  });

  const [volume, setVolume] = React.useState(1);
  const [isMuted, setIsMuted] = React.useState(false);
  const [currentAudioIndex, setCurrentAudioIndex] = React.useState(0);
  const [currentTextIndex, setCurrentTextIndex] = React.useState(-1);
  const [secondaryTextIndex, setSecondaryTextIndex] = React.useState(-1);

  const currentMedia = React.useMemo(() => {
    if (props.type === "movie" || props.type === "live") return props.src;
    if (
      props.type === "series" &&
      props.seasons &&
      props.seasons[currentSeasonIndex]
    ) {
      return props.seasons[currentSeasonIndex].episodes[currentEpisodeIndex];
    }
    return undefined;
  }, [props, currentSeasonIndex, currentEpisodeIndex]);

  const playerTitle = isSeries ? props.title : currentMedia?.title || "";

  const dash = useDashPlayer(
    videoRef,
    currentMedia,
    currentTextIndex,
    secondaryTextIndex,
    settings.subtitles.timeOffset
  );

  // --- Audio Boost Setup ---
  React.useEffect(() => {
    if (videoRef.current && !audioCtxRef.current) {
      // Initialize Audio Context only once if possible, or when video is ready
      try {
        const AudioContextClass =
          window.AudioContext ||
          (window as WindowWithWebkitAudio).webkitAudioContext;
        if (AudioContextClass) {
          const ctx = new AudioContextClass();
          const source = ctx.createMediaElementSource(videoRef.current);
          const gain = ctx.createGain();

          source.connect(gain);
          gain.connect(ctx.destination);

          audioCtxRef.current = ctx;
          gainNodeRef.current = gain;
          sourceNodeRef.current = source;
        }
      } catch (e) {
        console.warn("Audio Boost not supported or failed to initialize:", e);
      }
    }
  }, [videoRef]);

  // --- Apply Settings Side Effects ---
  React.useEffect(() => {
    const vol = isMuted ? 0 : volume;

    if (videoRef.current) {
      videoRef.current.volume = vol;
      videoRef.current.muted = isMuted;
      videoRef.current.playbackRate = settings.playbackSpeed;
    }

    if (dash.player) {
      dash.player.setVolume(vol);
      dash.player.setMute(isMuted);
    }

    // Apply Boost
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = settings.audio.volumeBoost;
    }
  }, [
    volume,
    isMuted,
    settings.playbackSpeed,
    settings.audio.volumeBoost,
    currentMedia,
    dash.player,
  ]);

  const activeChapter = React.useMemo(() => {
    if (!currentMedia?.chapters) return undefined;
    return currentMedia.chapters.find(
      (c) => dash.currentTime >= c.startTime && dash.currentTime < c.endTime
    );
  }, [currentMedia, dash.currentTime]);

  const triggerActivity = React.useCallback(() => {
    setUserIntentShowControls(true);
    setIsIdleOverlayVisible(false);

    if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
    if (idleTimeout.current) clearTimeout(idleTimeout.current);

    if (!activeMenu && dash.isPlaying) {
      controlsTimeout.current = setTimeout(
        () => setUserIntentShowControls(false),
        3000
      );
    }

    if (!dash.isPlaying && !activeMenu) {
      idleTimeout.current = setTimeout(() => {
        setIsIdleOverlayVisible(true);
        setUserIntentShowControls(false);
      }, 5000);
    }
  }, [activeMenu, dash.isPlaying]);

  React.useEffect(() => {
    triggerActivity();
  }, [dash.isPlaying, activeMenu, triggerActivity]);

  const handleSeekRel = React.useCallback(
    (s: number) => {
      dash.seek(Math.min(Math.max(0, dash.currentTime + s), dash.duration));
      triggerActivity();
    },
    [dash, triggerActivity]
  );

  const toggleFullscreen = React.useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current
        ?.requestFullscreen()
        .then(() => setIsFullscreen(true));
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  }, []);

  const handleNextEpisode = React.useCallback(() => {
    if (!isSeries || !props.seasons) return;
    const currentSeason = props.seasons[currentSeasonIndex];
    if (currentEpisodeIndex < currentSeason.episodes.length - 1) {
      setCurrentEpisodeIndex((p) => p + 1);
    } else if (currentSeasonIndex < props.seasons.length - 1) {
      setCurrentSeasonIndex((p) => p + 1);
      setCurrentEpisodeIndex(0);
    }
    setActiveMenu(null);
  }, [isSeries, props.seasons, currentSeasonIndex, currentEpisodeIndex]);

  usePlayerKeybinds({
    togglePlay: dash.togglePlay,
    toggleFullscreen,
    toggleMute: () => setIsMuted((p) => !p),
    seekRelative: handleSeekRel,
    seekAbsolute: dash.seek,
    adjustVolume: (d) => setVolume((v) => Math.max(0, Math.min(1, v + d))),
    nextEpisode: handleNextEpisode,
  });

  const finalShowControls =
    (userIntentShowControls ||
      !dash.isPlaying ||
      !!activeMenu ||
      dash.isEnded) &&
    !isIdleOverlayVisible;

  const value: PlayerContextType = {
    videoRef,
    containerRef,
    type: props.type,
    currentMedia,
    title: playerTitle,
    isPlaying: dash.isPlaying,
    isPaused: !dash.isPlaying,
    isEnded: dash.isEnded,
    isBuffering: dash.isBuffering,
    currentTime: dash.currentTime,
    duration: dash.duration,
    buffered: dash.buffered,
    volume,
    isMuted,
    isFullscreen,
    audioTracks: dash.audioTracks,
    currentAudioIndex,
    textTracks: dash.textTracks,
    currentTextIndex,
    secondaryTextIndex,
    subtitleText: dash.subtitleText,
    secondarySubtitleText: dash.secondarySubtitleText,
    showControls: finalShowControls,
    isIdleOverlayVisible,
    activeMenu,
    settings,
    activeChapter,
    seasons: props.seasons,
    currentSeasonIndex,
    currentEpisodeIndex,
    isVolumeExpanded,
    actions: {
      togglePlay: dash.togglePlay,
      seek: dash.seek,
      seekRelative: handleSeekRel,
      setVolume: (v) => {
        setVolume(v);
        if (v > 0) setIsMuted(false);
      },
      toggleMute: () => setIsMuted((p) => !p),
      toggleFullscreen,
      setAudioTrack: (i) => {
        dash.setAudioTrack(i);
        setCurrentAudioIndex(i);
        setActiveMenu(null);
      },
      setTextTrack: (i) => {
        setCurrentTextIndex(i);
      },
      setSecondaryTextTrack: (i) => {
        setSecondaryTextIndex(i);
      },
      updateSettings: (newSettings) => {
        setSettings(newSettings);
      },
      setActiveMenu,
      triggerActivity,
      nextEpisode: handleNextEpisode,
      loadEpisode: (s, e) => {
        setCurrentSeasonIndex(s);
        setCurrentEpisodeIndex(e);
        setActiveMenu(null);
      },
      setVolumeExpanded,
    },
  };

  return (
    <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>
  );
}

export const usePlayer = () => {
  const context = React.useContext(PlayerContext);
  if (!context)
    throw new Error("usePlayer must be used within a PlayerProvider");
  return context;
};
