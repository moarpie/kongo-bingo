"use client";
import dynamic from "next/dynamic";

import JSConfetti from "js-confetti";
import {
  Link2,
  Shuffle,
  Plus,
  X,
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
import { useSearchParams } from "next/navigation";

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
  const [seeds, setSeeds] = useState(() => {
    const ids = [...new Set(searchParams.getAll("id").filter(Boolean))];
    return ids.length ? ids : [randomSeed()];
  });
  const [copied, setCopied] = useState(false);
  const query = new URLSearchParams(seeds.map((id) => ["id", id])).toString();

  useEffect(() => {
    if (window.location.search !== "?" + query)
      window.history.replaceState(null, "", "?" + query);
  }, [query]);

  function changeBoards(next: string[]) {
    setCopied(false);
    setSeeds(next);
  }
  function freshSeed() {
    let id = randomSeed();
    while (seeds.includes(id)) id = randomSeed();
    return id;
  }

  const copyLink = async () => {
    await navigator.clipboard.writeText(
      window.location.origin + window.location.pathname + "?" + query,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="stage">
      <TopNav />
      <div className="collection-bar">
        <span>
          <Ticket /> {seeds.length} {seeds.length === 1 ? "plade" : "plader"}
        </span>
        <div className="actions">
          <button onClick={copyLink}>
            {copied ? <Check /> : <Link2 />}
            {copied ? "Kopieret" : "Kopiér link"}
          </button>
          <button
            className="gold"
            onClick={() => changeBoards([...seeds, freshSeed()])}
          >
            <Plus />
            Tilføj plade
          </button>
        </div>
      </div>
      <div className={seeds.length > 1 ? "boards multiple" : "boards"}>
        {seeds.map((seed, i) => (
          <Board
            key={seed}
            seed={seed}
            odds={odds}
            number={i + 1}
            replace={() =>
              changeBoards(seeds.map((id) => (id === seed ? freshSeed() : id)))
            }
            remove={
              seeds.length > 1
                ? () => changeBoards(seeds.filter((id) => id !== seed))
                : undefined
            }
          />
        ))}
      </div>
    </main>
  );
}

function Board({
  odds,
  seed,
  number,
  replace,
  remove,
}: {
  odds: OddsWord[];
  seed: string;
  number: number;
  replace: () => void;
  remove?: () => void;
}) {
  const thresholds = createThresholds(ODDS_SPAN_MIN, ODDS_SPAN_MAX);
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

  const toggleCell = (index: number) => {
    setCells((prev) => {
      const target = prev[index];
      if (target.empty) return prev;
      const next = [...prev];
      next[index] = { ...next[index], marked: !next[index].marked };
      return next;
    });
  };

  const icons = [PartyPopper, Crown, Martini, Sparkles, Wine];
  const words = cells.filter((c) => !c.empty);
  const marked = words.filter((c) => c.marked).length;
  return (
    <section className="board" aria-label={`Bingoplade ${number}`}>
      <div className="toolbar">
        <span className="plate">
          Plade {number} <b>#{seed}</b>
        </span>
        <div className="board-actions">
          <button onClick={replace} aria-label={`Skift plade ${number}`}>
            <Shuffle />
            Skift plade
          </button>
          {remove && (
            <button
              onClick={remove}
              aria-label={`Fjern plade ${number}`}
              title="Fjern plade"
            >
              <X />
            </button>
          )}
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
              cells.slice(0, index).filter((c) => c.empty).length % icons.length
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
        <button
          onClick={() =>
            setCells((prev) => prev.map((cell) => ({ ...cell, marked: false })))
          }
        >
          <RotateCcw />
          Ryd pladen
        </button>
      </div>
    </section>
  );
}

export default dynamic(() => Promise.resolve(OnlineBingo), { ssr: false });
