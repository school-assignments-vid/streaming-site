import * as React from "react";
import { PlayerSettings, TrackData, BaseMedia } from "../types";

interface PlayerContextType {
  currentMedia: BaseMedia | undefined;

  isPlaying: boolean;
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
  subtitleText: string | null;

  showControls: boolean;
  activeMenu: "episodes" | "languages" | "settings" | null;
  settings: PlayerSettings;

  actions: {
    togglePlay: () => void;
    seek: (time: number) => void;
    seekRelative: (seconds: number) => void;
    setVolume: (vol: number) => void;
    toggleMute: () => void;
    toggleFullscreen: () => void;
    setAudioTrack: (index: number) => void;
    setTextTrack: (index: number) => void;
    updateSettings: (s: PlayerSettings) => void;
    setActiveMenu: (menu: "languages" | "settings" | null) => void;
  };
}

export const PlayerContext = React.createContext<PlayerContextType | null>(
  null
);

export const usePlayer = () => {
  const context = React.useContext(PlayerContext);
  if (!context)
    throw new Error("usePlayer must be used within a PlayerProvider");
  return context;
};
