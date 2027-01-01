import { useEffect, useRef } from "react";
import {
  playPronunciation,
  stopPronunciation,
  warmUpPronunciation,
} from "@/lib/pronounce";
import type { ReviewMode, Word } from "@/types";

interface CardPronunciation {
  /** The card on screen; null while loading or on the finished screen. */
  word: Word | null;
  /** Identity of this showing of the card (the same word can come back). */
  cardKey: string | number;
  mode: ReviewMode;
  flipped: boolean;
  /** Sound is on and the auto-play setting allows it. */
  enabled: boolean;
}

/**
 * Says the English word the moment its English side is revealed: on entering
 * the card in EN→FA, and on turning it over in FA→EN. Shared by the daily
 * session, today's practice and free review so the three never drift apart.
 */
export function useCardPronunciation({
  word,
  cardKey,
  mode,
  flipped,
  enabled,
}: CardPronunciation) {
  // Read at reveal time only: toggling sound must not replay the word.
  const latest = useRef({ word, enabled });
  latest.current = { word, enabled };

  const revealedKey =
    word && (mode === "EN_TO_FA" || flipped) ? `${mode}:${cardKey}` : null;

  useEffect(() => {
    const { word, enabled } = latest.current;
    if (revealedKey === null) {
      // Back on a Persian side — don't let the previous word talk over it.
      stopPronunciation();
    } else if (word && enabled) {
      void playPronunciation(word);
    }
  }, [revealedKey]);

  useEffect(() => {
    warmUpPronunciation();
    return () => stopPronunciation();
  }, []);
}
