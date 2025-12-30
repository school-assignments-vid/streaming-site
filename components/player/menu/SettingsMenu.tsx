import * as React from "react";
import {
  IconCheck,
  IconAccessible,
  IconLetterCase,
  IconMusic,
  IconPlayerPlay,
  IconSparkles,
  IconClock,
  IconContrast,
} from "@tabler/icons-react";
import { usePlayer } from "../context/PlayerContext";
import baseStyles from "./Menu.module.scss";
import styles from "./SettingsMenu.module.scss";
import { Menu } from "./Menu";
import {
  MenuHeader,
  MenuRadioItem,
  MenuContent,
  useMenuNavigation,
  MenuPageTrigger,
} from "./MenuComponents";

// --- INTERNAL SETTINGS COMPONENTS ---

interface MenuSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  formatValue?: (v: number) => string;
  onChange: (v: number) => void;
}

function MenuSlider({
  label,
  value,
  min,
  max,
  step,
  formatValue,
  onChange,
}: MenuSliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className={styles.settingsGroup}>
      <div className={styles.controlHeader}>
        <span className={styles.controlLabel}>{label}</span>
        <span className={styles.controlValue}>
          {formatValue ? formatValue(value) : value}
        </span>
      </div>
      <div className={styles.rangeWrapper}>
        <input
          className={styles.menuRange}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <div
          className={styles.rangeFill}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
}

interface MenuButtonGroupProps {
  label: string;
  valueDisplay?: string;
  items: { label: string; onClick: () => void }[];
}

function MenuButtonGroup({ label, valueDisplay, items }: MenuButtonGroupProps) {
  return (
    <div className={styles.settingsGroup}>
      <div className={styles.controlHeader}>
        <span className={styles.controlLabel}>{label}</span>
        {valueDisplay && (
          <span className={styles.controlValue}>{valueDisplay}</span>
        )}
      </div>
      <div className={styles.controlButtons}>
        {items.map((item, idx) => (
          <button key={idx} onClick={item.onClick}>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// Helper to determine icon color based on background luminance
const getIconColorForBackground = (hex: string) => {
  if (hex === "transparent") return "white";
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? "black" : "white";
};

const ColorGrid = ({
  selected,
  onChange,
  colors,
}: {
  selected: string;
  onChange: (c: string) => void;
  colors: string[];
}) => (
  <div className={styles.settingsGroup}>
    <div className={styles.controlHeader}>
      <span className={styles.controlLabel}>Color</span>
    </div>
    <div className={styles.colorGrid}>
      {colors.map((c) => (
        <button
          key={c}
          className={`${styles.colorItem} ${
            selected === c ? styles.active : ""
          }`}
          onClick={() => onChange(c)}
        >
          <div className={styles.colorCircle} style={{ backgroundColor: c }}>
            {selected === c && (
              <IconCheck
                size={16}
                stroke={3}
                style={{ color: getIconColorForBackground(c) }}
              />
            )}
          </div>
        </button>
      ))}
    </div>
  </div>
);

// Constants
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const COLORS = [
  "#ffffff",
  "#ffff00",
  "#00ffff",
  "#ff00ff",
  "#00ff00",
  "#000000",
];

// --- MAIN SETTINGS COMPONENT ---

type SettingsPage =
  | "main"
  | "playback"
  | "audio"
  | "subtitles"
  | "subtitles_text"
  | "subtitles_background"
  | "subtitles_sync"
  | "accessibility";

export function SettingsMenu() {
  const { activeMenu, actions, settings } = usePlayer();
  const isOpen = activeMenu === "settings";

  // Use the standardized navigation hook
  const { page, direction, navigate } = useMenuNavigation<SettingsPage>(
    "main",
    isOpen
  );
  const shouldAnimate = settings.animationsEnabled;

  const goTo = (nextPage: SettingsPage) => {
    // Determine direction: "subtitles_" pages go back to "subtitles", others go back to "main"
    const isBack =
      nextPage === "main" ||
      (page.startsWith("subtitles_") && nextPage === "subtitles");
    navigate(nextPage, isBack ? "left" : "right");
  };

  const getHeaderTitle = () => {
    switch (page) {
      case "main":
        return "Settings";
      case "playback":
        return "Playback Speed";
      case "audio":
        return "Audio Settings";
      case "subtitles":
        return "Subtitles";
      case "subtitles_text":
        return "Text Appearance";
      case "subtitles_background":
        return "Background";
      case "subtitles_sync":
        return "Subtitle Sync";
      case "accessibility":
        return "Accessibility";
      default:
        return "Settings";
    }
  };

  const handleBack = () => {
    if (page === "main") return;
    if (page.startsWith("subtitles_")) goTo("subtitles");
    else goTo("main");
  };

  return (
    <Menu isOpen={isOpen} onClose={() => actions.setActiveMenu(null)}>
      <div className={baseStyles.menuSliderWrapper}>
        <MenuHeader
          title={getHeaderTitle()}
          onBack={page !== "main" ? handleBack : undefined}
        />

        <MenuContent activeKey={page} direction={direction}>
          {page === "main" ? (
            <>
              <MenuPageTrigger
                label="Playback"
                icon={<IconPlayerPlay size={18} />}
                rightText={
                  settings.playbackSpeed === 1
                    ? "Normal"
                    : `${settings.playbackSpeed}x`
                }
                onClick={() => goTo("playback")}
              />
              <MenuPageTrigger
                label="Audio"
                icon={<IconMusic size={18} />}
                onClick={() => goTo("audio")}
              />
              <MenuPageTrigger
                label="Subtitles"
                icon={<IconLetterCase size={18} />}
                onClick={() => goTo("subtitles")}
              />
              <MenuPageTrigger
                label="Accessibility"
                icon={<IconAccessible size={18} />}
                onClick={() => goTo("accessibility")}
              />
            </>
          ) : page === "playback" ? (
            SPEEDS.map((speed) => (
              <MenuRadioItem
                key={speed}
                label={speed === 1 ? "Normal" : `${speed}x`}
                isActive={settings.playbackSpeed === speed}
                onClick={() =>
                  actions.updateSettings({
                    ...settings,
                    playbackSpeed: speed,
                  })
                }
              />
            ))
          ) : page === "audio" ? (
            <MenuSlider
              label="Volume Boost"
              min={1}
              max={4}
              step={0.1}
              value={settings.audio.volumeBoost}
              formatValue={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) =>
                actions.updateSettings({
                  ...settings,
                  audio: { ...settings.audio, volumeBoost: v },
                })
              }
            />
          ) : page === "subtitles" ? (
            <>
              <MenuPageTrigger
                label="Text"
                icon={<IconLetterCase size={18} />}
                onClick={() => goTo("subtitles_text")}
              />
              <MenuPageTrigger
                label="Background"
                icon={<IconContrast size={18} />}
                onClick={() => goTo("subtitles_background")}
              />
              <MenuPageTrigger
                label="Sync"
                icon={<IconClock size={18} />}
                onClick={() => goTo("subtitles_sync")}
              />
            </>
          ) : page === "subtitles_text" ? (
            <>
              <MenuSlider
                label="Size"
                min={50}
                max={200}
                step={10}
                value={settings.subtitles.textSize}
                formatValue={(v) => `${v}%`}
                onChange={(v) =>
                  actions.updateSettings({
                    ...settings,
                    subtitles: { ...settings.subtitles, textSize: v },
                  })
                }
              />
              <ColorGrid
                selected={settings.subtitles.textColor}
                colors={COLORS}
                onChange={(c) =>
                  actions.updateSettings({
                    ...settings,
                    subtitles: { ...settings.subtitles, textColor: c },
                  })
                }
              />
            </>
          ) : page === "subtitles_background" ? (
            <MenuSlider
              label="Opacity"
              min={0}
              max={1}
              step={0.1}
              value={settings.subtitles.backgroundOpacity}
              formatValue={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) =>
                actions.updateSettings({
                  ...settings,
                  subtitles: {
                    ...settings.subtitles,
                    backgroundOpacity: v,
                  },
                })
              }
            />
          ) : page === "subtitles_sync" ? (
            <MenuButtonGroup
              label="Offset"
              valueDisplay={`${settings.subtitles.timeOffset}s`}
              items={[
                {
                  label: "-0.5s",
                  onClick: () =>
                    actions.updateSettings({
                      ...settings,
                      subtitles: {
                        ...settings.subtitles,
                        timeOffset: Number(
                          (settings.subtitles.timeOffset - 0.5).toFixed(1)
                        ),
                      },
                    }),
                },
                {
                  label: "Reset",
                  onClick: () =>
                    actions.updateSettings({
                      ...settings,
                      subtitles: { ...settings.subtitles, timeOffset: 0 },
                    }),
                },
                {
                  label: "+0.5s",
                  onClick: () =>
                    actions.updateSettings({
                      ...settings,
                      subtitles: {
                        ...settings.subtitles,
                        timeOffset: Number(
                          (settings.subtitles.timeOffset + 0.5).toFixed(1)
                        ),
                      },
                    }),
                },
              ]}
            />
          ) : page === "accessibility" ? (
            <button
              className={`${baseStyles.menuItem} ${baseStyles.justifyBetween}`}
              onClick={() =>
                actions.updateSettings({
                  ...settings,
                  animationsEnabled: !settings.animationsEnabled,
                })
              }
            >
              <div className={baseStyles.menuItemLeft}>
                <IconSparkles
                  size={18}
                  style={{ opacity: settings.animationsEnabled ? 1 : 0.4 }}
                />
                <span>Animations</span>
              </div>
              <div
                className={`${styles.toggleSwitch} ${
                  settings.animationsEnabled ? styles.on : styles.off
                } ${!shouldAnimate ? styles.noAnimate : ""}`}
              >
                <div className={styles.switchThumb} />
              </div>
            </button>
          ) : null}
        </MenuContent>
      </div>
    </Menu>
  );
}
