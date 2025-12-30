import * as React from "react";
import {
  IconPlayerPlayFilled,
  IconPlayerPauseFilled,
  IconRewindBackward10,
  IconRewindForward10,
  IconVolume,
  IconVolume2,
  IconVolumeOff,
  IconMessageLanguage,
  IconMaximize,
  IconMinimize,
  IconSettings,
} from "@tabler/icons-react";
import { usePlayer } from "../context/PlayerContext";
import styles from "./Controls.module.scss";

const formatTime = (timeInSeconds: number): string => {
  if (isNaN(timeInSeconds)) return "00:00";
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds % 60);
  return `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
};

export function Controls() {
  const {
    type,
    title,
    currentMedia,
    seasons,
    currentSeasonIndex,
    currentEpisodeIndex,
    isPlaying,
    isMuted,
    isFullscreen,
    currentTime,
    duration,
    volume,
    actions,
    settings,
    activeChapter,
    isVolumeExpanded,
  } = usePlayer();

  const isSeries = type === "series";

  const VolumeIcon = React.useMemo(() => {
    if (isMuted || volume === 0) return IconVolumeOff;
    if (volume < 0.5) return IconVolume2;
    return IconVolume;
  }, [isMuted, volume]);

  const blur = (e: React.MouseEvent) => {
    (e.currentTarget as HTMLElement).blur();
  };

  const shouldAnimate = settings.animationsEnabled;

  return (
    <div className={styles.toolbar}>
      <div className={`${styles.section} ${styles.left}`}>
        <div className={styles.controlGroup}>
          <button
            className={styles.controlBtn}
            onClick={(e) => {
              blur(e);
              actions.togglePlay();
            }}
          >
            {isPlaying ? <IconPlayerPauseFilled /> : <IconPlayerPlayFilled />}
          </button>
        </div>

        <div className={styles.controlGroup}>
          <button
            className={styles.controlBtn}
            onClick={(e) => {
              blur(e);
              actions.seekRelative(-10);
            }}
          >
            <IconRewindBackward10 />
          </button>
          <div className={styles.separator} />
          <button
            className={styles.controlBtn}
            onClick={(e) => {
              blur(e);
              actions.seekRelative(10);
            }}
          >
            <IconRewindForward10 />
          </button>
        </div>

        <div className={styles.controlGroup}>
          <div
            className={`${styles.volumeInteractiveArea} ${
              shouldAnimate ? styles.animated : ""
            } ${isVolumeExpanded ? styles.expanded : ""}`}
            onMouseEnter={() => actions.setVolumeExpanded(true)}
          >
            <button
              className={styles.controlBtn}
              onClick={(e) => {
                blur(e);
                actions.toggleMute();
              }}
            >
              <VolumeIcon size={20} />
            </button>
            <div className={styles.volumeSliderWrapper}>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => actions.setVolume(parseFloat(e.target.value))}
                onClick={(e) => e.stopPropagation()}
                className={styles.volumeSlider}
                style={{
                  // Use backgroundImage instead of background shorthand to preserve
                  // background-size defined in CSS module
                  backgroundImage: `linear-gradient(to right, #ffffff ${
                    (isMuted ? 0 : volume) * 100
                  }%, rgba(255, 255, 255, 0.2) ${
                    (isMuted ? 0 : volume) * 100
                  }%)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className={`${styles.section} ${styles.middle}`}>
        <div className={styles.controlGroup}>
          {isSeries && seasons ? (
            <button
              onClick={(e) => {
                blur(e);
                actions.setActiveMenu("episodes");
              }}
              className={`${styles.staticInfo} ${styles.controlBtn}`}
              style={{
                width: "auto",
                borderRadius: "24px",
                aspectRatio: "auto",
              }}
            >
              <span className={`${styles.controlText} ${styles.bold}`}>
                {title}
              </span>
              <div
                className={styles.separator}
                style={{ height: "16px", margin: "0 8px" }}
              />
              <span className={`${styles.controlText} ${styles.light}`}>
                S{seasons[currentSeasonIndex].seasonNumber}:E
                {
                  seasons[currentSeasonIndex].episodes[currentEpisodeIndex]
                    .number
                }{" "}
                {activeChapter ? activeChapter.label : currentMedia?.title}
              </span>
            </button>
          ) : (
            <div className={styles.staticInfo}>
              <span className={`${styles.controlText} ${styles.bold}`}>
                {title}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className={`${styles.section} ${styles.right}`}>
        <div className={`${styles.controlGroup} ${styles.timeGroup}`}>
          <span className={`${styles.controlText} ${styles.current}`}>
            {formatTime(currentTime)}
          </span>
          <span className={`${styles.controlText} ${styles.divider}`}>/</span>
          <span className={`${styles.controlText} ${styles.duration}`}>
            {formatTime(duration)}
          </span>
        </div>
        <div className={styles.controlGroup}>
          <button
            className={styles.controlBtn}
            onClick={(e) => {
              blur(e);
              actions.setActiveMenu("languages");
            }}
          >
            <IconMessageLanguage size={20} />
          </button>
          <div className={styles.separator} />
          <button
            className={styles.controlBtn}
            onClick={(e) => {
              blur(e);
              actions.setActiveMenu("settings");
            }}
          >
            <IconSettings size={20} />
          </button>
          <button
            className={styles.controlBtn}
            onClick={(e) => {
              blur(e);
              actions.toggleFullscreen();
            }}
          >
            {isFullscreen ? (
              <IconMinimize size={20} />
            ) : (
              <IconMaximize size={20} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
