"use client";
import dynamic from "next/dynamic";

import JSConfetti from "js-confetti";
import {
  Link2,
  Shuffle,
  RotateCcw,
  Crown,
  PartyPopper,
  Wine,
  Martini,
  Sparkles,
  Check,
  Ticket,
  Trophy,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import type { OddsWord } from "@/lib/odds";
import TopNav from "./top-nav";
import {
  BOARD_COLS,
  JACKPOT_ODDS_MIN,
  ODDS_SPAN_MAX,
  ODDS_SPAN_MIN,
  buildBoard,
  checkBingo,
  createThresholds,
  randomSeed,
  type BoardCell,
} from "./bingo-utils";

const CONFETTI_EMOJIS = [
  "🎉",
  "🎊",
  "🥂",
  "🍾",
  "✨",
  "👑",
  "🤴",
  "🇩🇰",
] as const;

function OnlineBingo({ odds }: { odds: OddsWord[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const thresholds = useMemo(
    () => createThresholds(ODDS_SPAN_MIN, ODDS_SPAN_MAX),
    [],
  );

  const [seed, setSeed] = useState(
    () => searchParams.get("id") || randomSeed(),
  );
  const [cells, setCells] = useState<BoardCell[]>(() =>
    buildBoard({
      odds,
      seed,
      thresholds,
      oddsSpanMin: ODDS_SPAN_MIN,
      oddsSpanMax: ODDS_SPAN_MAX,
      jackpotOddsMin: JACKPOT_ODDS_MIN,
    }),
  );

  const hasBingo = useMemo(() => checkBingo(cells), [cells]);

  useEffect(() => {
    const currentId = searchParams.get("id");
    if (currentId !== seed) {
      router.replace(`?id=${encodeURIComponent(seed)}`, { scroll: false });
    }
  }, [seed, router, searchParams]);

  useEffect(() => {
    if (!hasBingo || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const jsConfetti = new JSConfetti();
    void jsConfetti.addConfetti({
      emojis: [...CONFETTI_EMOJIS],
      emojiSize: 56,
      confettiNumber: 48,
    });
    return () => jsConfetti.destroyCanvas();
  }, [hasBingo]);

  const regenerateBoard = (nextSeed?: string) => {
    const activeSeed = nextSeed ?? randomSeed();
    setSeed(activeSeed);
    setCells(
      buildBoard({
        odds,
        seed: activeSeed,
        thresholds,
        oddsSpanMin: ODDS_SPAN_MIN,
        oddsSpanMax: ODDS_SPAN_MAX,
        jackpotOddsMin: JACKPOT_ODDS_MIN,
      }),
    );
  };

  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(seed)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Kunne ikke kopiere link", error);
    }
  };

  const toggleCell = (index: number) => {
    setCells((prev) => {
      const target = prev[index];
      if (target.empty) return prev;
      const next = [...prev];
      next[index] = { ...next[index], marked: !next[index].marked };
      return next;
    });
  };

  const [copied, setCopied] = useState(false);
  const icons = [PartyPopper, Crown, Martini, Sparkles, Wine];
  const words = cells.filter((c) => !c.empty);
  const marked = words.filter((c) => c.marked).length;
  return (
    <main className="stage">
      <TopNav />
      <section className="board" aria-label="Bingoplade">
        <div className="toolbar">
          <span className="plate">
            <Ticket /> Plade <b>#{seed}</b>
          </span>
          <div className="actions">
            <button onClick={copyLink}>
              {copied ? <Check /> : <Link2 />}
              {copied ? "Kopieret" : "Kopiér link"}
            </button>
            <button className="gold" onClick={() => regenerateBoard()}>
              <Shuffle />
              Ny plade
            </button>
          </div>
        </div>
        <div
          className="squares"
          key={seed}
          style={{
            gridTemplateColumns: "repeat(" + BOARD_COLS + ", minmax(0,1fr))",
          }}
        >
          {cells.map((cell, index) => {
            const Icon =
              icons[
                cells.slice(0, index).filter((c) => c.empty).length %
                  icons.length
              ];
            return cell.empty ? (
              <div key={index} className="tile blank" aria-hidden="true">
                <Icon />
              </div>
            ) : (
              <button
                key={index}
                className="tile"
                aria-pressed={cell.marked}
                onClick={() => toggleCell(index)}
              >
                {cell.marked && <Check />}
                <strong>{cell.word}</strong>
                <small>
                  <i className={cell.bucket} />
                  Odds {cell.odds.toFixed(2).replace(".", ",")}
                </small>
              </button>
            );
          })}
        </div>
        <div className="status">
          <span aria-live="polite">
            {hasBingo ? (
              <>
                <Trophy /> Bingo! Godt nytår!
              </>
            ) : (
              <>
                <span className="ticks">
                  {words.map((_, i) => (
                    <i key={i} className={i < marked ? "on" : ""} />
                  ))}
                </span>
                {marked} af {words.length} markeret
              </>
            )}
          </span>
          <button onClick={() => regenerateBoard(seed)}>
            <RotateCcw />
            Ryd pladen
          </button>
        </div>
      </section>
    </main>
  );
}

export default dynamic(() => Promise.resolve(OnlineBingo), { ssr: false });
