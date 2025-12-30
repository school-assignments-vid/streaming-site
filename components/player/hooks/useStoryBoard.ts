import { useState, useEffect, useMemo } from "react";

export interface StoryboardTile {
  url: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Cue {
  start: number;
  end: number;
  tile: StoryboardTile;
}

function parseTime(timeStr: string): number {
  const parts = timeStr.split(":");
  let seconds = 0;
  if (parts.length === 3) {
    seconds += parseInt(parts[0], 10) * 3600;
    seconds += parseInt(parts[1], 10) * 60;
    seconds += parseFloat(parts[2]);
  } else if (parts.length === 2) {
    seconds += parseInt(parts[0], 10) * 60;
    seconds += parseFloat(parts[1]);
  }
  return seconds;
}

export function useStoryboard(vttUrl?: string) {
  const [cues, setCues] = useState<Cue[]>([]);

  useEffect(() => {
    if (!vttUrl) {
      return;
    }

    fetch(vttUrl)
      .then((res) => res.text())
      .then((text) => {
        const lines = text.split("\n");
        const newCues: Cue[] = [];
        let currentStart = 0;
        let currentEnd = 0;

        for (const line of lines) {
          if (line.includes("-->")) {
            const [startStr, endStr] = line.split("-->").map((s) => s.trim());
            currentStart = parseTime(startStr);
            currentEnd = parseTime(endStr);
          } else if (line.trim().length > 0 && !line.startsWith("WEBVTT")) {
            const [urlPart, coords] = line.trim().split("#xywh=");
            if (coords) {
              const [x, y, w, h] = coords.split(",").map(Number);

              let finalUrl = urlPart;
              if (!urlPart.startsWith("http")) {
                const baseUrl = vttUrl.substring(
                  0,
                  vttUrl.lastIndexOf("/") + 1
                );
                finalUrl = baseUrl + urlPart;
              }

              newCues.push({
                start: currentStart,
                end: currentEnd,
                tile: { url: finalUrl, x, y, w, h },
              });
            }
          }
        }
        setCues(newCues);
      })
      .catch((err) => console.error("Failed to load storyboard:", err));
  }, [vttUrl]);

  const getTileAtTime = useMemo(
    () => (time: number) => {
      return cues.find((c) => time >= c.start && time < c.end)?.tile || null;
    },
    [cues]
  );

  return { getTileAtTime };
}
