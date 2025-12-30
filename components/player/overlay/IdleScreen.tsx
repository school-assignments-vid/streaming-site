import { usePlayer } from "../context/PlayerContext";
import styles from "./IdleScreen.module.scss";

export function IdleScreen() {
  const {
    isIdleOverlayVisible,
    type,
    title,
    currentMedia,
    seasons,
    currentSeasonIndex,
    currentEpisodeIndex,
    settings,
  } = usePlayer();

  if (!currentMedia) return null;

  const shouldAnimate = settings.animationsEnabled;

  return (
    <div
      className={`${styles.idleOverlay} ${
        isIdleOverlayVisible ? styles.visible : ""
      } ${shouldAnimate ? styles.animated : ""}`}
    >
      <div className={styles.idleContent}>
        {type === "series" && seasons ? (
          <>
            <h3 className={styles.seriesTitle}>{title}</h3>
            <h1 className={styles.episodeHeader}>
              <span className={styles.epNumber}>
                S{seasons[currentSeasonIndex].seasonNumber}:E
                {
                  seasons[currentSeasonIndex].episodes[currentEpisodeIndex]
                    .number
                }
              </span>{" "}
              {currentMedia.title}
            </h1>
          </>
        ) : (
          <h1 className={styles.episodeHeader}>{currentMedia.title}</h1>
        )}
        <p className={styles.description}>{currentMedia.desc}</p>
      </div>
    </div>
  );
}
