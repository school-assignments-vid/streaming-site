import * as React from "react";
import { IconBadgeCc, IconPlus, IconVolume } from "@tabler/icons-react";
import { usePlayer } from "../context/PlayerContext";
import baseStyles from "./Menu.module.scss";
import styles from "./LanguageMenu.module.scss";
import { Menu } from "./Menu";
import {
  MenuHeader,
  MenuPageTrigger,
  MenuRadioItem,
  MenuContent,
  useMenuNavigation,
} from "./MenuComponents";

type LanguagePage = "main" | "audio" | "text" | "secondary_text";

export function LanguageMenu() {
  const {
    activeMenu,
    actions,
    audioTracks,
    currentAudioIndex,
    textTracks,
    currentTextIndex,
    secondaryTextIndex,
  } = usePlayer();
  const isOpen = activeMenu === "languages";

  const { page, direction, navigate } = useMenuNavigation<LanguagePage>(
    "main",
    isOpen
  );

  // Data helpers
  const currentAudio = audioTracks[currentAudioIndex]?.label || "Unknown";
  const currentText =
    currentTextIndex === -1
      ? "Off"
      : textTracks[currentTextIndex]?.label || "Off";
  const currentSecondary =
    secondaryTextIndex === -1
      ? "Off"
      : textTracks[secondaryTextIndex]?.label || "Off";

  const getHeaderTitle = () => {
    switch (page) {
      case "main":
        return "Audio & Subtitles";
      case "audio":
        return "Audio";
      case "text":
        return "Subtitles";
      case "secondary_text":
        return "Secondary Subtitles";
    }
  };

  return (
    <Menu isOpen={isOpen} onClose={() => actions.setActiveMenu(null)}>
      <div className={baseStyles.menuSliderWrapper}>
        {/* Static Header */}
        <MenuHeader
          title={getHeaderTitle()}
          onBack={
            page !== "main" ? () => navigate("main", "left") : undefined
          }
        />

        {/* Animating Content Slide using Standard Components */}
        <MenuContent
          activeKey={page}
          direction={direction}
          className={styles.languageList}
        >
          {page === "main" ? (
            <>
              <MenuPageTrigger
                label="Audio"
                icon={<IconVolume size={18} />}
                rightText={currentAudio}
                onClick={() => navigate("audio", "right")}
              />
              <MenuPageTrigger
                label="Subtitles"
                icon={<IconBadgeCc size={18} />}
                rightText={currentText}
                onClick={() => navigate("text", "right")}
              />
              <MenuPageTrigger
                label="Secondary Subtitles"
                icon={<IconPlus size={18} />}
                rightText={currentSecondary}
                onClick={() => navigate("secondary_text", "right")}
              />
            </>
          ) : page === "audio" ? (
            audioTracks.map((t, i) => (
              <MenuRadioItem
                key={i}
                label={t.label}
                isActive={currentAudioIndex === i}
                onClick={() => actions.setAudioTrack(i)}
              />
            ))
          ) : (
            // Text or Secondary Text
            <>
              <MenuRadioItem
                label="Off"
                isActive={
                  (page === "text"
                    ? currentTextIndex
                    : secondaryTextIndex) === -1
                }
                onClick={() =>
                  page === "text"
                    ? actions.setTextTrack(-1)
                    : actions.setSecondaryTextTrack(-1)
                }
              />
              {textTracks.map((t, i) => (
                <MenuRadioItem
                  key={i}
                  label={t.label}
                  isActive={
                    (page === "text"
                      ? currentTextIndex
                      : secondaryTextIndex) === i
                  }
                  onClick={() =>
                    page === "text"
                      ? actions.setTextTrack(i)
                      : actions.setSecondaryTextTrack(i)
                  }
                />
              ))}
            </>
          )}
        </MenuContent>
      </div>
    </Menu>
  );
}