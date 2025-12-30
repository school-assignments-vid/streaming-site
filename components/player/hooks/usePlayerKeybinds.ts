import { useEffect } from "react";

interface UsePlayerKeybindsProps {
  togglePlay: () => void;
  toggleFullscreen: () => void;
  toggleMute: () => void;
  seekRelative: (seconds: number) => void;
  seekAbsolute: (time: number) => void;
  adjustVolume: (delta: number) => void;
  nextEpisode: () => void;
}

export function usePlayerKeybinds({
  togglePlay,
  toggleFullscreen,
  toggleMute,
  seekRelative,
  seekAbsolute,
  adjustVolume,
  nextEpisode,
}: UsePlayerKeybindsProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement as HTMLElement;
      if (
        activeElement &&
        ["INPUT", "TEXTAREA", "SELECT", "CONTENTEDITABLE"].includes(
          activeElement.tagName
        )
      )
        return;

      switch (e.key.toLowerCase()) {
        case " ":
        case "k":
          e.preventDefault();
          togglePlay();
          break;
        case "arrowleft":
        case "j":
          e.preventDefault();
          seekRelative(-10);
          break;
        case "arrowright":
        case "l":
          e.preventDefault();
          seekRelative(10);
          break;
        case "home":
          e.preventDefault();
          seekAbsolute(0);
          break;
        case "end":
          e.preventDefault();
          seekAbsolute(Infinity);
          break;
        case "arrowup":
          e.preventDefault();
          adjustVolume(0.1);
          break;
        case "arrowdown":
          e.preventDefault();
          adjustVolume(-0.1);
          break;
        case "m":
          e.preventDefault();
          toggleMute();
          break;
        case "f":
          e.preventDefault();
          toggleFullscreen();
          break;
        case "n":
          e.preventDefault();
          nextEpisode();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    togglePlay,
    toggleFullscreen,
    toggleMute,
    seekRelative,
    seekAbsolute,
    adjustVolume,
    nextEpisode,
  ]);
}
