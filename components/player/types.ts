export type MediaType = "movie" | "series" | "live";

export type ChapterType = "regular" | "skip" | "next";

export interface Chapter {
  id: string;
  startTime: number;
  endTime: number;
  label: string;
  type: ChapterType;
}

export interface BaseMedia {
  title: string;
  desc: string;
  url: string;
  chapters?: Chapter[];
  storyboard?: string;
}

export interface LiveStream extends BaseMedia {
  isDVR: boolean;
}

export interface Episode extends BaseMedia {
  id: string;
  img: string;
  number: number;
}

export interface Season {
  title: string;
  seasonNumber: number;
  episodes: Episode[];
}

export type VideoPlayerProps =
  | {
      type: "movie";
      src: BaseMedia;
      title?: never;
      seasons?: never;
      initialSeasonIndex?: never;
      initialEpisodeIndex?: never;
    }
  | {
      type: "series";
      title: string;
      seasons: Season[];
      initialSeasonIndex?: number;
      initialEpisodeIndex?: number;
      src?: never;
    }
  | {
      type: "live";
      src: LiveStream;
      title?: string;
      seasons?: never;
      initialSeasonIndex?: never;
      initialEpisodeIndex?: never;
    };

export interface TrackData {
  id: number;
  index: number;
  lang: string;
  label: string;
}

export interface SubtitleSettings {
  // Minimal: Colors, Offset, Opacity, Size
  textSize: number; // Percentage (50-200)
  textColor: string; // Hex
  backgroundOpacity: number; // 0-1
  timeOffset: number; // Seconds
}

export interface AudioSettings {
  volumeBoost: number;
}

export interface PlayerSettings {
  subtitles: SubtitleSettings;
  audio: AudioSettings;
  animationsEnabled: boolean;
  playbackSpeed: number;
}
