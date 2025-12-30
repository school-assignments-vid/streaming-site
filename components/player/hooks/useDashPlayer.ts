import { useEffect, useState, useCallback, useRef } from "react";
import * as dashjs from "dashjs";
import { BaseMedia, TrackData } from "../types";

export function useDashPlayer(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  currentMedia: BaseMedia | undefined,
  primaryTextIndex: number,
  secondaryTextIndex: number,
  subtitleOffset: number
) {
  const [player, setPlayer] = useState<dashjs.MediaPlayerClass | null>(null);

  // We use this ref ONLY to prevent calling methods on a destroyed player
  const playerRef = useRef<dashjs.MediaPlayerClass | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);

  // Time state
  const [internalCurrentTime, setInternalCurrentTime] = useState(0);
  const [seekTarget, setSeekTarget] = useState<number | null>(null);

  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [isEnded, setIsEnded] = useState(false);

  const [audioTracks, setAudioTracks] = useState<TrackData[]>([]);
  const [textTracks, setTextTracks] = useState<TrackData[]>([]);
  const [subtitleText, setSubtitleText] = useState<string | null>(null);
  const [secondarySubtitleText, setSecondarySubtitleText] = useState<
    string | null
  >(null);

  const prevOffsetRef = useRef(0);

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

  // --- 1. Dash Player Initialization ---
  useEffect(() => {
    if (!currentMedia || !videoRef.current) return;
    const video = videoRef.current;

    // Flag to prevent async actions if component unmounts
    let isCanceled = false;

    // Reset state on source change
    setIsBuffering(true);
    setAudioTracks([]);
    setTextTracks([]);

    // Create Instance
    const newPlayer = dashjs.MediaPlayer().create();
    playerRef.current = newPlayer;

    try {
      // A. INITIALIZE FIRST
      // Disable autoPlay so we can handle it safely after setup
      newPlayer.initialize(video, currentMedia.url, false);

      // B. SETTINGS (Safe to call after initialize)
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
    } catch (e) {
      console.warn("Dash.js initialization warning:", e);
    }

    // C. EVENT LISTENERS
    const onStreamInitialized = () => {
      if (isCanceled || !playerRef.current) return;
      try {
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
      } catch (e) {
        console.warn("Error in onStreamInitialized:", e);
      }
    };

    const onDashBuffering = () => {
      if (!isCanceled) setIsBuffering(true);
    };

    newPlayer.on(
      dashjs.MediaPlayer.events.STREAM_INITIALIZED,
      onStreamInitialized
    );
    newPlayer.on(dashjs.MediaPlayer.events.BUFFER_EMPTY, onDashBuffering);

    // D. FINALIZE & MANUAL PLAY
    // We wrap this in a timeout to ensure the current stack clears and the DOM is ready.
    const playTimeout = setTimeout(() => {
      if (!isCanceled && playerRef.current === newPlayer) {
        setPlayer(newPlayer);

        // Safety check before playing
        try {
          if (newPlayer.isReady()) {
            newPlayer.play();
          }
        } catch (error) {
          console.error("Autoplay failed:", error);
        }
      }
    }, 100);

    return () => {
      isCanceled = true;
      clearTimeout(playTimeout);

      playerRef.current = null;

      // Destroy player instance
      if (newPlayer) {
        newPlayer.destroy();
      }
      setPlayer(null);

      // EXPLICIT VIDEO CLEANUP
      // This is crucial for fixing the "attachView" error on episode switch.
      // It forces the video element to let go of the previous MediaSource.
      if (video) {
        video.removeAttribute("src");
        video.load();
      }

      // Reset State
      setIsPlaying(false);
      setIsBuffering(true);
      setBuffered(0);
      setDuration(0);
      setInternalCurrentTime(0);
      setSeekTarget(null);
    };
  }, [currentMedia, videoRef]);

  // --- 2. Native Video Events ---
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onTimeUpdate = () => {
      setInternalCurrentTime(video.currentTime);
      if (video.readyState >= 3 && !video.paused) setIsBuffering(false);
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

    const onPause = () => {
      setIsPlaying(false);
      setIsBuffering(false);
    };

    const onEnded = () => {
      setIsPlaying(false);
      setIsEnded(true);
    };

    const onWaiting = () => setIsBuffering(true);
    const onPlaying = () => setIsBuffering(false);
    const onCanPlay = () => setIsBuffering(false);

    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("durationchange", onDurationChange);
    video.addEventListener("progress", onProgress);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEnded);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("canplay", onCanPlay);

    if (video.readyState >= 3) {
      setIsBuffering(false);
    }

    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("durationchange", onDurationChange);
      video.removeEventListener("progress", onProgress);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("canplay", onCanPlay);
    };
  }, [videoRef]);

  // --- 3. Subtitle Offset Logic ---
  useEffect(() => {
    if (!videoRef.current) return;
    const video = videoRef.current;

    const delta = subtitleOffset - prevOffsetRef.current;
    if (delta === 0) return;

    for (let i = 0; i < video.textTracks.length; i++) {
      const track = video.textTracks[i];
      if (track.cues) {
        for (let j = 0; j < track.cues.length; j++) {
          const cue = track.cues[j];
          cue.startTime += delta;
          cue.endTime += delta;
        }
      }
    }
    prevOffsetRef.current = subtitleOffset;
  }, [subtitleOffset, videoRef]);

  // --- 4. Track Management ---
  useEffect(() => {
    if (!videoRef.current || !player) return;
    const video = videoRef.current;

    // Guard: Ensure player is ready before setting tracks
    try {
      if (primaryTextIndex !== -1) player.setTextTrack(primaryTextIndex);
    } catch (e) {
      // Ignore track errors during switching
    }

    const updateCues = () => {
      const tracks = video.textTracks;

      for (let i = 0; i < tracks.length; i++) {
        if (i !== primaryTextIndex && i !== secondaryTextIndex) {
          tracks[i].mode = "disabled";
        }
      }

      if (primaryTextIndex !== -1 && tracks[primaryTextIndex]) {
        tracks[primaryTextIndex].mode = "hidden";
        const active = tracks[primaryTextIndex].activeCues;
        if (active && active.length > 0) {
          setSubtitleText((active[active.length - 1] as VTTCue).text);
        } else {
          setSubtitleText(null);
        }
      } else {
        setSubtitleText(null);
      }

      if (secondaryTextIndex !== -1 && tracks[secondaryTextIndex]) {
        tracks[secondaryTextIndex].mode = "hidden";
        const active = tracks[secondaryTextIndex].activeCues;
        if (active && active.length > 0) {
          setSecondarySubtitleText((active[active.length - 1] as VTTCue).text);
        } else {
          setSecondarySubtitleText(null);
        }
      } else {
        setSecondarySubtitleText(null);
      }
    };

    const onCueChange = () => updateCues();

    for (let i = 0; i < video.textTracks.length; i++) {
      video.textTracks[i].oncuechange = onCueChange;
    }
    updateCues();

    return () => {
      for (let i = 0; i < video.textTracks.length; i++) {
        video.textTracks[i].oncuechange = null;
      }
    };
  }, [player, videoRef, primaryTextIndex, secondaryTextIndex]);

  // --- Actions ---
  const togglePlay = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    try {
      if (isPlaying) p.pause();
      else p.play();
    } catch (e) {
      console.warn("Toggle play failed", e);
    }
  }, [isPlaying]);

  const seek = useCallback((time: number) => {
    const p = playerRef.current;
    if (!p) return;
    try {
      setSeekTarget(time);
      p.seek(time);
      setIsEnded(false);
    } catch (e) {
      console.warn("Seek failed", e);
    }
  }, []);

  const setAudioTrack = useCallback((index: number) => {
    const p = playerRef.current;
    if (!p) return;
    try {
      const tracks = p.getTracksFor("audio");
      if (tracks[index]) p.setCurrentTrack(tracks[index]);
    } catch (e) {
      console.warn("Set audio track failed", e);
    }
  }, []);

  const setTextTrack = useCallback((index: number) => {
    const p = playerRef.current;
    if (!p) return;
    try {
      p.setTextTrack(index);
    } catch (e) {
      console.warn("Set text track failed", e);
    }
  }, []);

  return {
    player,
    isPlaying,
    isBuffering,
    isEnded,
    currentTime: seekTarget !== null ? seekTarget : internalCurrentTime,
    duration,
    buffered,
    audioTracks,
    textTracks,
    subtitleText,
    secondarySubtitleText,
    togglePlay,
    seek,
    setAudioTrack,
    setTextTrack,
  };
}
