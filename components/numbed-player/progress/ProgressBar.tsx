import * as React from "react";
import { usePlayer } from "../context/PlayerContext";
import "./ProgressBar.scss";

export function ProgressBar() {
  const { currentTime, duration, buffered, actions } = usePlayer();
  const progressBarRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const calculateTime = React.useCallback(
    (clientX: number) => {
      if (progressBarRef.current && duration > 0) {
        const rect = progressBarRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
        return (x / rect.width) * duration;
      }
      return 0;
    },
    [duration]
  );

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    actions.seek(calculateTime(e.clientX));
  };

  React.useEffect(() => {
    if (!isDragging) return;
    const handleMouseMove = (e: MouseEvent) =>
      actions.seek(calculateTime(e.clientX));
    const handleMouseUp = () => setIsDragging(false);

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, actions, calculateTime]);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      className="progress-area"
      ref={progressBarRef}
      onMouseDown={handleMouseDown}
    >
      <div className="track">
        <div className="buffer" style={{ width: `${buffered}%` }}></div>
        <div className="filled" style={{ width: `${progressPercent}%` }}></div>
        <div className="thumb" style={{ left: `${progressPercent}%` }}></div>
      </div>
    </div>
  );
}
