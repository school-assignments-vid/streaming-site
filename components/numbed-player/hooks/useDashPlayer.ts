import { useEffect, useState, useCallback } from "react";
import * as dashjs from "dashjs";
import { BaseMedia, TrackData } from "../types";

export function useDashPlayer(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  currentMedia: BaseMedia | undefined
) {
  const [player, setPlayer] = useState<dashjs.MediaPlayerClass | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [isEnded, setIsEnded] = useState(false);

  const [audioTracks, setAudioTracks] = useState<TrackData[]>([]);
  const [textTracks, setTextTracks] = useState<TrackData[]>([]);
  const [subtitleText, setSubtitleText] = useState<string | null>(null);

  const getLabel = (t: dashjs.MediaInfo, i: number, type: string) => {
    if (t.labels?.[0]?.text) return t.labels[0].text;
    if (t.lang) {
      try {
        return (
          new Intl.DisplayNames(["en"], { type: "language" }).of(t.lang) ||
          t.lang
        );
      } catch {
        return t.lang;
      }
    }
    return `${type} ${i + 1}`;
  };

  useEffect(() => {
    if (!currentMedia || !videoRef.current) return;
    const video = videoRef.current;

    const newPlayer = dashjs.MediaPlayer().create();
    newPlayer.initialize(video, currentMedia.url, false);

    // ---------------------- SETTINGS ---------------------- //
    newPlayer.updateSettings({
      streaming: {
        abr: {
          rules: {
            throughputRule: { active: true },
            bolaRule: { active: true },
            insufficientBufferRule: { active: true },
            switchHistoryRule: { active: true },
            droppedFramesRule: { active: true },
            abandonRequestsRule: { active: true },
          },
          autoSwitchBitrate: { video: true, audio: true },
          initialBitrate: { video: 5000 },
          minBitrate: { video: 2000, audio: -1 },
        },
        buffer: {
          fastSwitchEnabled: true,
          bufferTimeAtTopQuality: 30,
          stallThreshold: 0.5,
        },
      },
    });

    // ------------------- EVENT HANDLERS ------------------- //
    const onStreamInitialized = () => {
      const audio = newPlayer.getTracksFor("audio");
      setAudioTracks(
        audio.map((t: dashjs.MediaInfo, i: number) => ({
          id: i,
          index: t.index ?? i,
          lang: t.lang || "unk",
          label: getLabel(t, i, "Audio"),
        }))
      );

      const text = newPlayer.getTracksFor("text");
      setTextTracks(
        text.map((t: dashjs.MediaInfo, i: number) => ({
          id: i,
          index: t.index ?? i,
          lang: t.lang || "unk",
          label: getLabel(t, i, "Subtitle"),
        }))
      );
      newPlayer.setTextTrack(-1);
    };

    const onTextTracksAdded = () => {
      const tracks = video.textTracks;
      for (let i = 0; i < tracks.length; i++) {
        tracks[i].mode = "hidden";
        tracks[i].oncuechange = (e) => {
          const t = e.target as TextTrack;
          if (t.mode === "hidden" && t.activeCues && t.activeCues.length > 0) {
            setSubtitleText(
              (t.activeCues[t.activeCues.length - 1] as VTTCue).text
            );
          } else if (!t.activeCues || t.activeCues.length === 0) {
            setSubtitleText(null);
          }
        };
      }
    };

    const onBuffering = () => setIsBuffering(true);
    const onPlaying = () => setIsBuffering(false);

    newPlayer.on(
      dashjs.MediaPlayer.events.STREAM_INITIALIZED,
      onStreamInitialized
    );
    newPlayer.on(
      dashjs.MediaPlayer.events.TEXT_TRACKS_ADDED,
      onTextTracksAdded
    );
    newPlayer.on(dashjs.MediaPlayer.events.PLAYBACK_STALLED, onBuffering);
    newPlayer.on(dashjs.MediaPlayer.events.BUFFER_EMPTY, onBuffering);
    newPlayer.on(dashjs.MediaPlayer.events.TRACK_CHANGE_RENDERED, onPlaying);

    setTimeout(() => {
      setPlayer(newPlayer);
    }, 0);

    return () => {
      newPlayer.destroy();
      setPlayer(null);
    };
  }, [currentMedia, videoRef]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (video.readyState >= 3) setIsBuffering(false);
    };
    const onDurationChange = () => setDuration(video.duration);
    const onProgress = () => {
      if (video.buffered.length > 0) {
        const end = video.buffered.end(video.buffered.length - 1);
        setBuffered((end / (video.duration || 1)) * 100);
      }
    };
    const onPlay = () => {
      setIsPlaying(true);
      setIsEnded(false);
    };
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      setIsEnded(true);
    };
    const onWaiting = () => setIsBuffering(true);
    const onCanPlay = () => setIsBuffering(false);

    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("durationchange", onDurationChange);
    video.addEventListener("progress", onProgress);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEnded);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("canplay", onCanPlay);

    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("durationchange", onDurationChange);
      video.removeEventListener("progress", onProgress);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("canplay", onCanPlay);
    };
  }, [videoRef]);

  // ----------------------- ACTIONS ---------------------- //
  const togglePlay = useCallback(() => {
    if (!player) return;
    if (isPlaying) player.pause();
    else player.play();
  }, [player, isPlaying]);

  const seek = useCallback(
    (time: number) => {
      if (!player) return;
      player.seek(time);
      setIsEnded(false);
    },
    [player]
  );

  const setAudioTrack = useCallback(
    (index: number) => {
      if (!player) return;
      const tracks = player.getTracksFor("audio");
      if (tracks[index]) player.setCurrentTrack(tracks[index]);
    },
    [player]
  );

  const setTextTrack = useCallback(
    (index: number) => {
      if (!player || !videoRef.current) return;
      player.setTextTrack(index);
      const htmlTracks = videoRef.current.textTracks;
      for (let tr = 0; tr < htmlTracks.length; tr++)
        htmlTracks[tr].mode = "disabled";
      if (index !== -1 && htmlTracks[index]) htmlTracks[index].mode = "hidden";
      else setSubtitleText(null);
    },
    [player, videoRef]
  );

  return {
    player,
    isPlaying,
    isBuffering,
    isEnded,
    currentTime,
    duration,
    buffered,
    audioTracks,
    textTracks,
    subtitleText,
    togglePlay,
    seek,
    setAudioTrack,
    setTextTrack,
  };
}
