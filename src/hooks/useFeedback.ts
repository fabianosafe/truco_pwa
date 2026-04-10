"use client";

import { useEffect, useRef } from "react";

import { POINT_SOUND_PATH } from "@/lib/constants";

export function useFeedback() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(POINT_SOUND_PATH);
    audio.volume = 0.18;
    audio.preload = "auto";
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  async function triggerPointFeedback() {
    if ("vibrate" in navigator) {
      navigator.vibrate(50);
    }

    try {
      const audio = audioRef.current;

      if (audio) {
        audio.currentTime = 0;
        await audio.play();
      }
    } catch {
      // Ignore autoplay and codec issues so scoring never blocks.
    }
  }

  return {
    triggerPointFeedback,
  };
}
