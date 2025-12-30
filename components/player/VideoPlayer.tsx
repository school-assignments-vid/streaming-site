"use client";

import { PlayerProvider, usePlayer } from "./context/PlayerContext";
import { ProgressBar } from "./progress/ProgressBar";
import { Controls } from "./controls/Controls";
import { SubtitleOverlay } from "./overlay/SubtitleOverlay";
import { EpisodeMenu } from "./menu/EpisodeMenu";
import { LanguageMenu } from "./menu/LanguageMenu";
import { SettingsMenu } from "./menu/SettingsMenu";
import { IdleScreen } from "./overlay/IdleScreen";
import { MarkerOverlay } from "./overlay/MarkerOverlay";
import { VideoPlayerProps } from "./types";
import styles from "./VideoPlayer.module.scss";

function PlayerLayout() {
  const {
    videoRef,
    containerRef,
    showControls,
    isPlaying,
    activeMenu,
    isEnded,
    isBuffering,
    seasons,
    settings,
    actions,
  } = usePlayer();

  const isInterfaceVisible = showControls || activeMenu || isEnded;
  const shouldAnimate = settings.animationsEnabled;

  return (
    <div
      ref={containerRef}
      className={`${styles.playerRoot} ${
        !showControls && isPlaying && !activeMenu ? styles.hideCursor : ""
      }`}
      onMouseMove={actions.triggerActivity}
      onMouseLeave={() => !activeMenu && actions.triggerActivity()}
      onClick={() => !showControls && actions.triggerActivity()}
    >
      <video ref={videoRef} className={styles.videoContent} playsInline />

      <SubtitleOverlay />
      <MarkerOverlay />

      <div
        className={`${styles.loaderOverlay} ${
          isBuffering ? styles.active : ""
        } ${shouldAnimate ? styles.animated : ""}`}
      >
        <div className={styles.spinner} />
      </div>

      <IdleScreen />

      {seasons && <EpisodeMenu />}
      <LanguageMenu />
      <SettingsMenu />

      <div
        className={`${styles.playerInterface} ${
          !isInterfaceVisible ? styles.hidden : ""
        } ${shouldAnimate ? styles.animated : ""}`}
        onMouseLeave={() => actions.setVolumeExpanded(false)}
      >
        <ProgressBar />
        <Controls />
      </div>
    </div>
  );
}

export default function VideoPlayer(props: VideoPlayerProps) {
  return (
    <PlayerProvider {...props}>
      <PlayerLayout />
    </PlayerProvider>
  );
}
