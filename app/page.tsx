"use client";

import React from "react";
import VideoPlayer from "@/components/player/VideoPlayer"; // Adjust path if needed based on your folder structure
import { Episode, Season } from "@/components/player/types";

// --- Mock Data ---

const MOCK_EPISODES_S1: Episode[] = [
  {
    id: "s1e1",
    number: 1,
    title: "The Beginning",
    desc: "Big Buck Bunny wakes up in his beautiful forest home, unaware of the adventures that await him.",
    url: "https://dash.akamaized.net/akamai/bbb_30fps/bbb_30fps.mpd",
    img: "https://upload.wikimedia.org/wikipedia/commons/c/c5/Big_buck_bunny_poster_big.jpg",
    storyboard:
      "https://image.mux.com/TOO1Ohvh4E8mEkUod5cw3JMFfTsYv75dA702Y7ea7VgM/storyboard.vtt",
  },
  {
    id: "s1e2",
    number: 2,
    title: "The Conflict",
    desc: "A trio of rodents starts to annoy our hero. Tensions rise in the forest.",
    url: "https://dash.akamaized.net/akamai/bbb_30fps/bbb_30fps.mpd",
    img: "https://upload.wikimedia.org/wikipedia/commons/c/c5/Big_buck_bunny_poster_big.jpg",
  },
  {
    id: "s1e3",
    number: 3,
    title: "The Revenge",
    desc: "Buck decides he has had enough and plans a creative revenge operation.",
    url: "https://dash.akamaized.net/akamai/bbb_30fps/bbb_30fps.mpd",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Big.Buck.Bunny.-.Opening.Screen.png/640px-Big.Buck.Bunny.-.Opening.Screen.png",
  },
];

const MOCK_EPISODES_S2: Episode[] = [
  {
    id: "s2e1",
    number: 1,
    title: "New Horizons",
    desc: "After the events of last season, Buck explores the wider world beyond the forest.",
    url: "https://dash.akamaized.net/akamai/bbb_30fps/bbb_30fps.mpd",
    img: "https://upload.wikimedia.org/wikipedia/commons/c/c5/Big_buck_bunny_poster_big.jpg",
  },
  {
    id: "s2e2",
    number: 2,
    title: "Winter is Coming",
    desc: "Snow falls on the forest for the first time. The rodents return.",
    url: "https://dash.akamaized.net/akamai/bbb_30fps/bbb_30fps.mpd",
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Big_Buck_Bunny_first_minute_frame.png/640px-Big_Buck_Bunny_first_minute_frame.png",
  },
];

const SEASONS: Season[] = [
  {
    title: "Season 1",
    seasonNumber: 1,
    episodes: MOCK_EPISODES_S1,
  },
  {
    title: "Season 2",
    seasonNumber: 2,
    episodes: MOCK_EPISODES_S2,
  },
];

export default function WatchPage() {
  return (
    <div style={{ width: "100%", height: "100vh", background: "#000" }}>
      <VideoPlayer
        type="series"
        title="Big Buck Bunny Chronicles"
        seasons={SEASONS}
        initialSeasonIndex={0}
        initialEpisodeIndex={0}
      />
    </div>
  );
}
