"use client";

import VideoPlayer from "@/components/numbed-player/VideoPlayer";
import { BaseMedia } from "@/components/numbed-player/types";

const DASH: BaseMedia = {
  url: "https://dash.akamaized.net/akamai/test/caption_test/ElephantsDream/elephants_dream_480p_heaac5_1_https.mpd",
};

export default function WatchPage() {
  return <VideoPlayer src={DASH} />;
}
