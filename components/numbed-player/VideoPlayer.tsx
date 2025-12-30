"use client";

import * as React from "react";
import { useDashPlayer } from "./hooks/useDashPlayer";
import { PlayerContext } from "./context/PlayerContext";
import { ProgressBar } from "./progress/ProgressBar";
import { Controls } from "./controls/Controls";
import { SubtitleOverlay } from "./overlay/SubtitleOverlay";
import { LanguageMenu, SettingsMenu } from "./menu/Menu";
import "./VideoPlayer.scss";

import { VideoPlayerProps, PlayerSettings, BaseMedia } from "./types";

export default function VideoPlayer(props: VideoPlayerProps) {
  const [showControls, setShowControls] = React.useState(true);
  const [activeMenu, setActiveMenu] = React.useState<
    "languages" | "settings" | null
  >(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const [settings, setSettings] = React.useState<PlayerSettings>({
    subtitles: { size: "Normal", color: "White" },
  });
  const [volume, setVolume] = React.useState(1);
  const [isMuted, setIsMuted] = React.useState(false);

  const videoRef = React.useRef<HTMLVideoElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const controlsTimeout = React.useRef<NodeJS.Timeout | null>(null);

  const currentMedia: BaseMedia | undefined = props.src;

  const dash = useDashPlayer(videoRef, currentMedia);

  const [currentAudioIndex, setCurrentAudioIndex] = React.useState(0);
  const [currentTextIndex, setCurrentTextIndex] = React.useState(-1);

  React.useEffect(() => {
    if (dash.player) {
      dash.player.setVolume(volume);
      dash.player.setMute(isMuted);
    }
  }, [volume, isMuted, dash.player]);

  const handleSeekRel = React.useCallback(
    (s: number) => {
      dash.seek(Math.min(Math.max(0, dash.currentTime + s), dash.duration));
    },
    [dash]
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

  const handleSetAudio = (i: number) => {
    dash.setAudioTrack(i);
    setCurrentAudioIndex(i);
    setActiveMenu(null);
  };
  const handleSetText = (i: number) => {
    dash.setTextTrack(i);
    setCurrentTextIndex(i);
    setActiveMenu(null);
  };

  const handleMouseMove = React.useCallback(() => {
    setShowControls(true);
    if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
    if (!activeMenu)
      controlsTimeout.current = setTimeout(() => setShowControls(false), 3000);
  }, [activeMenu]);

  if (!currentMedia) return <div className="player-root">No Media</div>;

  return (
    <PlayerContext.Provider
      value={{
        currentMedia,
        isPlaying: dash.isPlaying,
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
        subtitleText: dash.subtitleText,
        showControls: showControls || !dash.isPlaying || !!activeMenu,
        activeMenu,
        settings,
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
          setAudioTrack: handleSetAudio,
          setTextTrack: handleSetText,
          updateSettings: setSettings,
          setActiveMenu,
        },
      }}
    >
      <div
        ref={containerRef}
        className={`player-root ${
          !showControls && dash.isPlaying && !activeMenu ? "hide-cursor" : ""
        }`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => !activeMenu && setShowControls(false)}
        onClick={() => !showControls && handleMouseMove()}
      >
        <video ref={videoRef} className="video-content" playsInline />
        <SubtitleOverlay />
        {dash.isBuffering && (
          <div className="loader-overlay">
            <div className="spinner" />
          </div>
        )}
        <LanguageMenu />
        <SettingsMenu />
        <div
          className={`player-interface ${
            !showControls && !activeMenu && !dash.isEnded ? "hidden" : ""
          }`}
        >
          <ProgressBar />
          <Controls />
        </div>
      </div>
    </PlayerContext.Provider>
  );
}
