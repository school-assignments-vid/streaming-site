import * as React from "react";
import Image from "next/image";
import {
  IconChevronLeft,
  IconChevronRight,
  IconPhoto,
} from "@tabler/icons-react";
import { usePlayer } from "../context/PlayerContext";
import baseStyles from "./Menu.module.scss";
import styles from "./EpisodeMenu.module.scss";
import { Menu } from "./Menu";
import { useMenuNavigation, MenuContent } from "./MenuComponents";

export function EpisodeMenu() {
  const {
    activeMenu,
    actions,
    seasons,
    currentSeasonIndex,
    currentEpisodeIndex,
  } = usePlayer();
  const isOpen = activeMenu === "episodes";

  // Use generic navigation hook where 'page' is the season index
  const {
    page: browsingSeasonIndex,
    direction,
    navigate,
    setPage,
  } = useMenuNavigation<number>(currentSeasonIndex, isOpen);

  // Sync browsing season with current season when menu opens
  React.useEffect(() => {
    if (isOpen) {
      setPage(currentSeasonIndex);
    }
  }, [isOpen, currentSeasonIndex, setPage]);

  if (!seasons) return null;
  const browsingSeason = seasons[browsingSeasonIndex] || seasons[0];

  const handleSeasonChange = (newIndex: number) => {
    navigate(newIndex, newIndex > browsingSeasonIndex ? "right" : "left");
  };

  return (
    <Menu
      isOpen={isOpen}
      onClose={() => actions.setActiveMenu(null)}
      position="center"
    >
      <div className={baseStyles.menuSliderWrapper}>
        {/* Static Header Area */}
        <div className={`${baseStyles.menuHeaderRow} ${styles.seasonHeader}`}>
          <div className={styles.seasonInfo}>
            <span className={styles.seasonNumber}>
              Season {browsingSeason?.seasonNumber}
            </span>
            {browsingSeason?.title && (
              <span className={styles.seasonTitle}>{browsingSeason.title}</span>
            )}
          </div>
          <div className={styles.seasonNav}>
            <button
              onClick={() => handleSeasonChange(browsingSeasonIndex - 1)}
              disabled={browsingSeasonIndex === 0}
              className={baseStyles.backBtn}
            >
              <IconChevronLeft size={20} />
            </button>
            <button
              onClick={() => handleSeasonChange(browsingSeasonIndex + 1)}
              disabled={browsingSeasonIndex === seasons.length - 1}
              className={baseStyles.backBtn}
            >
              <IconChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Content Area using Standardized MenuContent */}
        <MenuContent
          activeKey={browsingSeasonIndex}
          direction={direction}
          className={styles.menuListContent}
        >
          {browsingSeason?.episodes.map((ep, idx) => {
            const isActiveEpisode =
              browsingSeasonIndex === currentSeasonIndex &&
              idx === currentEpisodeIndex;

            return (
              <button
                key={ep.id}
                className={`${styles.episodeItem} ${
                  isActiveEpisode ? styles.active : ""
                }`}
                onClick={() => actions.loadEpisode(browsingSeasonIndex, idx)}
              >
                <div className={styles.epThumb}>
                  {ep.img ? (
                    <Image
                      src={ep.img}
                      alt={ep.title}
                      fill
                      sizes="160px"
                      style={{ objectFit: "cover" }}
                    />
                  ) : (
                    <IconPhoto size={24} />
                  )}
                  {isActiveEpisode && (
                    <div className={styles.playingIndicator}>
                      <div className={styles.bar} />
                      <div className={styles.bar} />
                      <div className={styles.bar} />
                    </div>
                  )}
                </div>
                <div className={styles.epInfo}>
                  <div className={styles.epHeaderRow}>
                    <span className={styles.epNum}>{ep.number}</span>
                    <span className={styles.epTitle}>{ep.title}</span>
                  </div>
                  <div className={styles.epDesc}>{ep.desc}</div>
                </div>
              </button>
            );
          })}
        </MenuContent>
      </div>
    </Menu>
  );
}
