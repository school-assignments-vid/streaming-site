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
import "./Controls.scss";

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
    isPlaying,
    isMuted,
    isFullscreen,
    currentTime,
    duration,
    volume,
    actions,
  } = usePlayer();

  const VolumeIcon = React.useMemo(() => {
    if (isMuted || volume === 0) return IconVolumeOff;
    if (volume < 0.5) return IconVolume2;
    return IconVolume;
  }, [isMuted, volume]);

  const blur = (e: React.MouseEvent) => {
    (e.currentTarget as HTMLElement).blur();
  };

  return (
    <div className="toolbar">
      <div className="section left">
        <div className="control-group">
          <button
            className="play-button"
            onClick={(e) => {
              blur(e);
              actions.togglePlay();
            }}
          >
            {isPlaying ? <IconPlayerPauseFilled /> : <IconPlayerPlayFilled />}
          </button>
        </div>

        <div className="control-group">
          <button
            onClick={(e) => {
              blur(e);
              actions.seekRelative(-10);
            }}
          >
            <IconRewindBackward10 />
          </button>
          <div className="separator" />
          <button
            onClick={(e) => {
              blur(e);
              actions.seekRelative(10);
            }}
          >
            <IconRewindForward10 />
          </button>
        </div>

        <div className="control-group">
          <div className="volume-interactive-area">
            <button
              className="mute-btn"
              onClick={(e) => {
                blur(e);
                actions.toggleMute();
              }}
            >
              <VolumeIcon />
            </button>
            <div className="volume-slider-wrapper">
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => actions.setVolume(parseFloat(e.target.value))}
                onClick={(e) => e.stopPropagation()}
                className="volume-slider"
                style={{
                  background: `linear-gradient(to right, #ffffff ${
                    (isMuted ? 0 : volume) * 100
                  }%, rgba(255, 255, 255, 0.3) ${
                    (isMuted ? 0 : volume) * 100
                  }%)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="section right">
        <div className="control-group time-group">
          <span className="control-text current">
            {formatTime(currentTime)}
          </span>
          <span className="control-text divider">/</span>
          <span className="control-text duration">{formatTime(duration)}</span>
        </div>
        <div className="control-group">
          <button
            onClick={(e) => {
              blur(e);
              actions.setActiveMenu("languages");
            }}
          >
            <IconMessageLanguage />
          </button>
          <div className="separator" />
          <button
            onClick={(e) => {
              blur(e);
              actions.setActiveMenu("settings");
            }}
          >
            <IconSettings />
          </button>
          <button
            onClick={(e) => {
              blur(e);
              actions.toggleFullscreen();
            }}
          >
            {isFullscreen ? <IconMinimize /> : <IconMaximize />}
          </button>
        </div>
      </div>
    </div>
  );
}
