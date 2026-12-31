"use client";
import dynamic from "next/dynamic";

import { Printer, RefreshCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import type { OddsWord } from "@/lib/odds";
import TopNav from "./top-nav";
import {
  BOARD_COLS,
  JACKPOT_ODDS_MIN,
  ODDS_SPAN_MAX,
  ODDS_SPAN_MIN,
  buildBoard,
  createThresholds,
  randomSeed,
  type BoardCell,
} from "./bingo-utils";

function generateJob(
  odds: OddsWord[],
  count: number,
  thresholds: ReturnType<typeof createThresholds>,
) {
  const clamped = Math.max(1, Math.min(50, Math.floor(count)));
  const seeds: string[] = [];
  const seen = new Set<string>();

  while (seeds.length < clamped) {
    const next = randomSeed();
    if (seen.has(next)) continue;
    seen.add(next);
    seeds.push(next);
  }

  const boards = seeds.map((seed) =>
    buildBoard({
      odds,
      seed,
      thresholds,
      oddsSpanMin: ODDS_SPAN_MIN,
      oddsSpanMax: ODDS_SPAN_MAX,
      jackpotOddsMin: JACKPOT_ODDS_MIN,
    }),
  );

  return { seeds, boards };
}

function PrintBingo({ odds }: { odds: OddsWord[] }) {
  const thresholds = useMemo(
    () => createThresholds(ODDS_SPAN_MIN, ODDS_SPAN_MAX),
    [],
  );

  const [count, setCount] = useState(6);
  const [job, setJob] = useState(() => generateJob(odds, 6, thresholds));
  const [shouldPrint, setShouldPrint] = useState(false);

  useEffect(() => {
    if (!shouldPrint) return;
    const handleAfterPrint = () => setShouldPrint(false);
    window.addEventListener("afterprint", handleAfterPrint);
    const frame = window.requestAnimationFrame(() => window.print());

    return () => {
      window.removeEventListener("afterprint", handleAfterPrint);
      window.cancelAnimationFrame(frame);
    };
  }, [shouldPrint]);

  const regenerateAll = () => setJob(generateJob(odds, count, thresholds));

  const applyCount = () => setJob(generateJob(odds, count, thresholds));

  return (
    <div className="main">
      <div className="print-only hidden bg-white text-black">
        <div className="mx-auto max-w-[210mm]">
          {Array.from({ length: Math.ceil(job.boards.length / 2) }).map(
            (_, pageIndex) => {
              const firstIndex = pageIndex * 2;
              const secondIndex = firstIndex + 1;
              const first = job.boards[firstIndex];
              const second = job.boards[secondIndex];

              return (
                <div key={`page-${pageIndex}`} className="break-after-page">
                  <div className="grid grid-rows-2 gap-6">
                    <PrintableBoard
                      seed={job.seeds[firstIndex]}
                      cells={first}
                    />
                    {second ? (
                      <PrintableBoard
                        seed={job.seeds[secondIndex]}
                        cells={second}
                      />
                    ) : (
                      <div />
                    )}
                  </div>
                </div>
              );
            },
          )}
        </div>
      </div>

      <div className="stage no-print">
        <TopNav />
        <section className="board print-tools">
          <label htmlFor="count">Antal plader</label>
          <input
            id="count"
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          />
          <button onClick={applyCount}>Opdatér</button>
          <button className="gold" onClick={regenerateAll}>
            <RefreshCcw />
            Bland pladerne
          </button>
        </section>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {job.boards.map((board, idx) => (
            <PrintableBoard
              key={job.seeds[idx]}
              seed={job.seeds[idx]}
              cells={board}
            />
          ))}
        </div>

        <div className="board print-bar">
          <span>
            {job.boards.length} plader · {Math.ceil(job.boards.length / 2)}{" "}
            A4-ark
          </span>
          <button className="gold" onClick={() => setShouldPrint(true)}>
            <Printer />
            Print alle
          </button>
        </div>
      </div>
    </div>
  );
}

function PrintableBoard({ seed, cells }: { seed: string; cells: BoardCell[] }) {
  return (
    <div>
      <section className="text-zinc-900 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-600">
              Konge-bingo
            </p>
            <p className="text-sm font-semibold text-zinc-900">
              Bingoplade (id: {seed})
            </p>
          </div>
          <div className="text-right text-[10px] text-zinc-500">
            3×4 felter • 2-3 per række
          </div>
        </div>

        <div
          className="mt-3 grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${BOARD_COLS}, minmax(0, 1fr))`,
          }}
        >
          {cells.map((cell, index) => (
            <div
              key={`${seed}-${index}`}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-lg border min-w-0 wrap-anywhere px-1 py-2 text-center text-xs font-semibold ${
                cell.empty
                  ? "border-zinc-200 bg-zinc-100 text-zinc-100"
                  : "border-zinc-300"
              }`}
            >
              {cell.empty ? (
                <span className="sr-only">Tomt felt</span>
              ) : (
                <>
                  <span className="leading-tight">{cell.word}</span>
                  <span className="text-[10px] font-medium text-zinc-600">
                    Odds: {cell.odds.toFixed(2)}
                  </span>
                </>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="print-only mt-3 hidden items-center justify-between gap-3">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-500">
          Brikker (8 stk.)
        </p>
        <div
          className="inline-grid grid-cols-8"
          style={{ columnGap: "1mm", rowGap: "1mm" }}
        >
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={`${seed}-token-${idx}`}
              className="flex h-[12mm] w-[12mm] items-center justify-center rounded-sm bg-zinc-800 text-[14px] text-white"
              style={{ printColorAdjust: "exact" }}
            >
              👑
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default dynamic(() => Promise.resolve(PrintBingo), { ssr: false });
