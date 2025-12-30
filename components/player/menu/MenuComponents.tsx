import * as React from "react";
import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
} from "@tabler/icons-react";
import { usePlayer } from "../context/PlayerContext";
import styles from "./Menu.module.scss";

// --- HOOKS ---

export function useMenuNavigation<T>(initialPage: T, isVisible: boolean) {
  const [page, setPage] = React.useState<T>(initialPage);
  const [direction, setDirection] = React.useState<"left" | "right" | null>(
    null
  );

  // Reset to initial page when menu closes
  React.useEffect(() => {
    if (!isVisible) {
      setPage(initialPage);
      setDirection(null);
    }
  }, [isVisible, initialPage]);

  // Clear animation direction after transition completes to prevent re-animation
  React.useEffect(() => {
    if (direction) {
      const timer = setTimeout(() => setDirection(null), 300);
      return () => clearTimeout(timer);
    }
  }, [direction]);

  const navigate = React.useCallback((newPage: T, dir: "left" | "right") => {
    setDirection(dir);
    setPage(newPage);
  }, []);

  return { page, direction, navigate, setPage, setDirection };
}

// --- LAYOUT COMPONENTS ---

interface MenuContentProps {
  children: React.ReactNode;
  activeKey: string | number;
  direction: "left" | "right" | null;
  className?: string;
}

export function MenuContent({
  children,
  activeKey,
  direction,
  className,
}: MenuContentProps) {
  const { settings } = usePlayer();
  const shouldAnimate = settings.animationsEnabled;

  const animClass =
    shouldAnimate && direction
      ? direction === "right"
        ? styles.slideInRight
        : styles.slideInLeft
      : "";

  return (
    <div className={`${styles.menuContentSlide} ${animClass}`} key={activeKey}>
      <div className={`${styles.menuScroll} ${className || ""}`}>
        {children}
      </div>
    </div>
  );
}

// --- HEADER ---

interface MenuHeaderProps {
  title: string;
  onBack?: () => void;
  rightContent?: React.ReactNode;
}

export function MenuHeader({ title, onBack, rightContent }: MenuHeaderProps) {
  return (
    <div className={styles.menuHeaderRow}>
      {onBack ? (
        <button onClick={onBack} className={styles.backBtn}>
          <IconChevronLeft size={18} />
        </button>
      ) : (
        <div style={{ width: 30 }} />
      )}
      <span className={styles.headerTitle}>{title}</span>
      {rightContent || <div style={{ width: 30 }} />}
    </div>
  );
}

// --- ITEMS ---

interface MenuItemProps {
  label: string;
  icon?: React.ReactNode;
  rightText?: string;
  onClick: () => void;
  isActive?: boolean;
}

export function MenuItem({
  label,
  icon,
  rightText,
  onClick,
  isActive,
}: MenuItemProps) {
  return (
    <button
      className={`${styles.menuItem} ${styles.justifyBetween} ${
        isActive ? styles.active : ""
      }`}
      onClick={onClick}
    >
      <div className={styles.menuItemLeft}>
        {icon}
        <span>{label}</span>
      </div>
      <div className={styles.menuItemRight}>
        {rightText && <span>{rightText}</span>}
        <IconChevronRight size={14} />
      </div>
    </button>
  );
}

// Semantic wrapper for navigation triggers
export function MenuPageTrigger(props: MenuItemProps) {
  return <MenuItem {...props} />;
}

interface MenuRadioItemProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  subLabel?: string;
}

export function MenuRadioItem({
  label,
  isActive,
  onClick,
  subLabel,
}: MenuRadioItemProps) {
  return (
    <button
      className={`${styles.menuItem} ${isActive ? styles.active : ""}`}
      onClick={onClick}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
        }}
      >
        <span>{label}</span>
        {subLabel && (
          <span style={{ fontSize: "11px", opacity: 0.6 }}>{subLabel}</span>
        )}
      </div>
      {isActive && <IconCheck size={16} />}
    </button>
  );
}
