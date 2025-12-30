import * as React from "react";
import { usePlayer } from "../context/PlayerContext";
import styles from "./Menu.module.scss";

interface MenuProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  position?: "right" | "center";
}

export function Menu({
  isOpen,
  onClose,
  children,
  position = "right",
}: MenuProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const { settings } = usePlayer();
  const shouldAnimate = settings.animationsEnabled;
  const [isMounted, setIsMounted] = React.useState(isOpen);
  const [isActive, setIsActive] = React.useState(false);
  const [menuHeight, setMenuHeight] = React.useState<number | undefined>(
    undefined
  );

  React.useEffect(() => {
    if (isOpen) {
      setIsMounted(true);
      if (shouldAnimate) {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => setIsActive(true))
        );
      } else {
        setIsActive(true);
      }
    } else {
      setIsActive(false);
      if (shouldAnimate) {
        const timer = setTimeout(() => setIsMounted(false), 300);
        return () => clearTimeout(timer);
      } else {
        setIsMounted(false);
      }
    }
  }, [isOpen, shouldAnimate]);

  React.useLayoutEffect(() => {
    if (!contentRef.current) return;
    const updateHeight = () => {
      // Allow flexbox to handle height, but we can set min-height or transitions here if needed
      // With the new CSS max-height logic, explicit height might not be needed for simple cases
      // but keeping it for the transition effect.
      if (contentRef.current) setMenuHeight(contentRef.current.offsetHeight);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [children, isMounted]);

  if (!isMounted) return null;

  return (
    <>
      <div
        className={`${styles.menuBackdrop} ${isActive ? styles.open : ""}`}
        style={{ transition: shouldAnimate ? undefined : "none" }}
        onClick={onClose}
      />
      <div
        ref={containerRef}
        className={`${styles.menuContainer} ${
          position === "center" ? styles.positionCenter : styles.positionRight
        } ${isActive ? styles.open : ""}`}
        style={{
          height: menuHeight ? `${menuHeight}px` : "auto",
          transition: shouldAnimate ? undefined : "none",
        }}
      >
        <div ref={contentRef} className={styles.menuInnerWrapper}>
          {children}
        </div>
      </div>
    </>
  );
}
