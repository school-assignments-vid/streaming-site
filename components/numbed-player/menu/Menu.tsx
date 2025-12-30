import * as React from "react";
import {
  IconChevronLeft,
  IconChevronRight,
  IconCheck,
  IconVolume,
  IconBadgeCc,
  IconLetterCase,
} from "@tabler/icons-react";
import { usePlayer } from "../context/PlayerContext";
import { SubtitleSettings } from "../types";
import "./Menu.scss";

interface MenuProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  position?: "right" | "center";
}

function Menu({ isOpen, onClose, children, position = "right" }: MenuProps) {
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  return (
    <>
      <div className="menu-backdrop" onClick={onClose} />
      <div className={`menu-container position-${position}`}>{children}</div>
    </>
  );
}

export function LanguageMenu() {
  const {
    activeMenu,
    actions,
    audioTracks,
    currentAudioIndex,
    textTracks,
    currentTextIndex,
  } = usePlayer();
  const [view, setView] = React.useState<"main" | "audio" | "text">("main");

  React.useEffect(() => {
    if (activeMenu !== "languages") setView("main");
  }, [activeMenu]);
  const currentAudio = audioTracks[currentAudioIndex]?.label || "Unknown";
  const currentText =
    currentTextIndex === -1
      ? "Off"
      : textTracks[currentTextIndex]?.label || "Off";

  if (view === "main") {
    return (
      <Menu
        isOpen={activeMenu === "languages"}
        onClose={() => actions.setActiveMenu(null)}
      >
        <div className="menu-header-row">
          <span className="header-title">Audio & Subtitles</span>
        </div>
        <div className="menu-scroll">
          <button
            className="menu-item justify-between"
            onClick={() => setView("audio")}
          >
            <div className="flex items-center gap-3">
              <IconVolume size={18} />
              <span>Audio</span>
            </div>
            <div className="flex items-center gap-1 text-white/50 text-xs">
              <span>{currentAudio}</span>
              <IconChevronRight size={14} />
            </div>
          </button>
          <button
            className="menu-item justify-between"
            onClick={() => setView("text")}
          >
            <div className="flex items-center gap-3">
              <IconBadgeCc size={18} />
              <span>Subtitles</span>
            </div>
            <div className="flex items-center gap-1 text-white/50 text-xs">
              <span>{currentText}</span>
              <IconChevronRight size={14} />
            </div>
          </button>
        </div>
      </Menu>
    );
  }

  const renderList = (
    title: string,
    items: { label: string }[],
    currentIdx: number,
    onSelect: (i: number) => void
  ) => (
    <Menu
      isOpen={activeMenu === "languages"}
      onClose={() => actions.setActiveMenu(null)}
    >
      <div className="menu-header-row">
        <button onClick={() => setView("main")} className="back-btn">
          <IconChevronLeft size={18} />
        </button>
        <span className="header-title">{title}</span>
      </div>
      <div className="menu-scroll">
        {title === "Subtitles" && (
          <button
            className={`menu-item ${currentIdx === -1 ? "active" : ""}`}
            onClick={() => onSelect(-1)}
          >
            <span>Off</span>
            {currentIdx === -1 && <IconCheck size={16} />}
          </button>
        )}
        {items.map((t, i) => (
          <button
            key={i}
            className={`menu-item ${currentIdx === i ? "active" : ""}`}
            onClick={() => onSelect(i)}
          >
            <span>{t.label}</span>
            {currentIdx === i && <IconCheck size={16} />}
          </button>
        ))}
      </div>
    </Menu>
  );

  if (view === "audio")
    return renderList(
      "Audio",
      audioTracks,
      currentAudioIndex,
      actions.setAudioTrack
    );
  if (view === "text")
    return renderList(
      "Subtitles",
      textTracks,
      currentTextIndex,
      actions.setTextTrack
    );
  return null;
}

export function SettingsMenu() {
  const { activeMenu, actions, settings } = usePlayer();
  const [page, setPage] = React.useState<"main" | "subtitles">("main");
  React.useEffect(() => {
    if (activeMenu !== "settings") setPage("main");
  }, [activeMenu]);

  if (page === "main") {
    return (
      <Menu
        isOpen={activeMenu === "settings"}
        onClose={() => actions.setActiveMenu(null)}
      >
        <div className="menu-header-row">
          <span className="header-title">Settings</span>
        </div>
        <div className="menu-scroll">
          <button
            className="menu-item justify-between"
            onClick={() => setPage("subtitles")}
          >
            <div className="flex items-center gap-3">
              <IconLetterCase size={18} />
              <span>Subtitle Appearance</span>
            </div>
            <IconChevronRight size={14} />
          </button>
        </div>
      </Menu>
    );
  }

  const SIZES: SubtitleSettings["size"][] = ["Small", "Normal", "Large"];
  const COLORS: SubtitleSettings["color"][] = ["White", "Yellow", "Cyan"];

  return (
    <Menu
      isOpen={activeMenu === "settings"}
      onClose={() => actions.setActiveMenu(null)}
    >
      <div className="menu-header-row">
        <button onClick={() => setPage("main")} className="back-btn">
          <IconChevronLeft size={18} />
        </button>
        <span className="header-title">Subtitles</span>
      </div>
      <div className="menu-scroll">
        <div className="menu-section-label">Size</div>
        {SIZES.map((s) => (
          <button
            key={s}
            className={`menu-item ${
              settings.subtitles.size === s ? "active" : ""
            }`}
            onClick={() =>
              actions.updateSettings({
                ...settings,
                subtitles: { ...settings.subtitles, size: s },
              })
            }
          >
            <span>{s}</span>
            {settings.subtitles.size === s && <IconCheck size={16} />}
          </button>
        ))}
        <div className="menu-section-label">Color</div>
        {COLORS.map((c) => (
          <button
            key={c}
            className={`menu-item ${
              settings.subtitles.color === c ? "active" : ""
            }`}
            onClick={() =>
              actions.updateSettings({
                ...settings,
                subtitles: { ...settings.subtitles, color: c },
              })
            }
          >
            <span>{c}</span>
            {settings.subtitles.color === c && <IconCheck size={16} />}
          </button>
        ))}
      </div>
    </Menu>
  );
}
