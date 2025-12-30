import * as React from "react";
import { usePlayer } from "../context/PlayerContext";
import { useStoryboard } from "../hooks/useStoryBoard";
import styles from "./ProgressBar.module.scss";

const formatTime = (seconds: number) => {
  if (isNaN(seconds)) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

export function ProgressBar() {
  const { currentTime, duration, buffered, actions, currentMedia } =
    usePlayer();
  const progressBarRef = React.useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = React.useState(false);
  const [hoverTime, setHoverTime] = React.useState<number | null>(null);
  const [hoverX, setHoverX] = React.useState<number | null>(null);

  const { getTileAtTime } = useStoryboard(currentMedia?.storyboard);

  // Unified logic to calculate time and position from mouse event
  const calculateHover = React.useCallback(
    (clientX: number) => {
      if (progressBarRef.current && duration > 0) {
        const rect = progressBarRef.current.getBoundingClientRect();
        const offsetX = Math.max(0, Math.min(clientX - rect.left, rect.width));
        const time = (offsetX / rect.width) * duration;
        return { time, offsetX };
      }
      return { time: 0, offsetX: 0 };
    },
    [duration]
  );

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    const { time, offsetX } = calculateHover(e.clientX);
    actions.seek(time);
    setHoverTime(time);
    setHoverX(offsetX);
  };

  // Handle Dragging (Window Level)
  React.useEffect(() => {
    if (!isDragging) return;

    const handleWindowMove = (e: MouseEvent) => {
      const { time, offsetX } = calculateHover(e.clientX);
      actions.seek(time);
      setHoverTime(time);
      setHoverX(offsetX);
    };

    const handleWindowUp = () => {
      setIsDragging(false);
    };

    window.addEventListener("mousemove", handleWindowMove);
    window.addEventListener("mouseup", handleWindowUp);
    return () => {
      window.removeEventListener("mousemove", handleWindowMove);
      window.removeEventListener("mouseup", handleWindowUp);
    };
  }, [isDragging, actions, calculateHover]);

  // Handle Hovering (Element Level)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) return; // Window listener handles this when dragging
    const { time, offsetX } = calculateHover(e.clientX);
    setHoverTime(time);
    setHoverX(offsetX);
  };

  const handleMouseLeave = () => {
    if (!isDragging) {
      setHoverTime(null);
      setHoverX(null);
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const tile = hoverTime !== null ? getTileAtTime(hoverTime) : null;

  return (
    <div
      className={styles.progressArea}
      ref={progressBarRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Tooltip */}
      {hoverTime !== null && hoverX !== null && (
        <div className={styles.tooltip} style={{ left: hoverX }}>
          {tile && (
            <div
              className={styles.tooltipImg}
              style={{
                backgroundImage: `url(${tile.url})`,
                backgroundPosition: `-${tile.x}px -${tile.y}px`,
                width: `${tile.w}px`,
                height: `${tile.h}px`,
              }}
            />
          )}
          <div className={styles.tooltipTime}>{formatTime(hoverTime)}</div>
        </div>
      )}

      <div className={styles.track}>
        <div className={styles.buffer} style={{ width: `${buffered}%` }}></div>
        <div
          className={styles.filled}
          style={{ width: `${progressPercent}%` }}
        ></div>
        <div
          className={styles.thumb}
          style={{ left: `${progressPercent}%` }}
        ></div>
      </div>
    </div>
  );
}
