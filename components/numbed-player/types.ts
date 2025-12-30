export interface BaseMedia {
  url: string;
}

export type VideoPlayerProps = {
  src: BaseMedia;
};

export interface TrackData {
  id: number;
  index: number;
  lang: string;
  label: string;
}

export interface SubtitleSettings {
  size: "Small" | "Normal" | "Large";
  color: "White" | "Yellow" | "Cyan";
}

export interface PlayerSettings {
  subtitles: SubtitleSettings;
}
