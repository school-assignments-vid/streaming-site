import {
  IconPlayerSkipForwardFilled,
  IconPlayerTrackNextFilled,
} from "@tabler/icons-react";
import { usePlayer } from "../context/PlayerContext";
import styles from "./MarkerOverlay.module.scss";

export function MarkerOverlay() {
  const {
    activeChapter,
    duration,
    actions,
    showControls,
    isIdleOverlayVisible,
    settings,
  } = usePlayer();

  if (!activeChapter || isIdleOverlayVisible) return null;
  if (activeChapter.type === "regular") return null;

  const shouldAnimate = settings.animationsEnabled;

  return (
    <div
      className={`${styles.markerOverlayContainer} ${
        showControls ? styles.controlsVisible : ""
      } ${shouldAnimate ? styles.animated : ""}`}
    >
      <div className={`${styles.section} ${styles.right}`}>
        <div
          className={`${styles.markerGroup} ${
            shouldAnimate ? styles.animateEntry : ""
          }`}
          key={activeChapter.id}
        >
          <button
            className={styles.markerBtn}
            onClick={(e) => {
              e.stopPropagation();
              if (activeChapter.type === "next") {
                actions.nextEpisode();
              } else if (activeChapter.type === "skip") {
                actions.seek(activeChapter.endTime || duration);
              }
            }}
          >
            <span className={styles.label}>{activeChapter.label}</span>
            <div className={styles.iconWrapper}>
              {activeChapter.type === "next" ? (
                <IconPlayerTrackNextFilled size={18} />
              ) : (
                <IconPlayerSkipForwardFilled size={18} />
              )}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
