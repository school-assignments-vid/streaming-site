import * as React from "react";
import { usePlayer } from "../context/PlayerContext";
import styles from "./SubtitleOverlay.module.scss";

export function SubtitleOverlay() {
  const { subtitleText, secondarySubtitleText, showControls, settings } =
    usePlayer();

  if (!subtitleText && !secondarySubtitleText) return null;

  const { textSize, textColor, backgroundOpacity } = settings.subtitles;

  const shouldAnimate = settings.animationsEnabled;
  
  // Text Style (Simplified)
  const textStyle = {
    fontSize: `${textSize}%`,
    color: textColor, // Text is always opaque in this simple mode
    // Background is always black with variable opacity
    backgroundColor: `rgba(0, 0, 0, ${backgroundOpacity})`,
    padding: "2px 6px",
    borderRadius: "4px",
    display: "inline-block",
  } as React.CSSProperties;

  const secondaryStyle = {
    fontSize: `${textSize * 0.75}%`,
    color: "rgba(255, 255, 255, 0.8)",
    backgroundColor: "rgba(0,0,0,0.5)",
    marginBottom: "8px",
    padding: "2px 4px",
    borderRadius: "4px",
  } as React.CSSProperties;

  return (
    <div
      className={`${styles.subtitleContainer} ${
        !showControls ? styles.shiftedDown : ""
      } ${shouldAnimate ? styles.animated : ""}`}
    >
      <div style={{ textAlign: "center" }}>
        {secondarySubtitleText && (
          <div style={{ marginBottom: "4px" }}>
            <span
              className={`${styles.subtitleText} ${styles.secondary}`}
              style={secondaryStyle}
              dangerouslySetInnerHTML={{ __html: secondarySubtitleText }}
            />
          </div>
        )}

        {subtitleText && (
          <div>
            <span
              className={`${styles.subtitleText} ${styles.primary}`}
              style={textStyle}
              dangerouslySetInnerHTML={{ __html: subtitleText }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
