import { usePlayer } from "../context/PlayerContext";
import "./SubtitleOverlay.scss";

export function SubtitleOverlay() {
  const { subtitleText, showControls, settings } = usePlayer();
  if (!subtitleText) return null;
  const { size, color } = settings.subtitles;

  return (
    <div
      className={`subtitle-container ${!showControls ? "shifted-down" : ""}`}
    >
      <span
        className={`subtitle-text size-${size.toLowerCase()} color-${color.toLowerCase()}`}
        dangerouslySetInnerHTML={{ __html: subtitleText }}
      />
    </div>
  );
}
