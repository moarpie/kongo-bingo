"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { CircleHelp, Crown, Grid2X2, Printer, X } from "lucide-react";

export default function TopNav() {
  const print = usePathname() === "/print";
  const rules = useRef<HTMLDialogElement>(null);
  return (
    <>
      <nav className="mast">
        <Link href="/" className="brand">
          <Crown />
          KongeBingo
        </Link>
        <div className="switch">
          <Link href="/" aria-current={!print ? "page" : undefined}>
            <Grid2X2 />
            Online
          </Link>
          <Link href="/print" aria-current={print ? "page" : undefined}>
            <Printer />
            Print
          </Link>
        </div>
        <button
          className="rules"
          onClick={() => rules.current?.showModal()}
          aria-label="Spilleregler"
        >
          <CircleHelp />
          <span>Spilleregler</span>
        </button>
      </nav>
      <header className="hero">
        <p>✦　31. december 2026　✦</p>
        <h1>
          {print ? "Print" : "Nytårs"}
          <em>bingo</em>
        </h1>
        {print
          ? "To plader pr. A4-ark. Vælg op til 50 plader."
          : "Markér ordene, når kongen siger dem i sin nytårstale."}
      </header>
      <dialog ref={rules} aria-label="Spilleregler">
        <button
          className="rules"
          aria-label="Luk"
          onClick={() => rules.current?.close()}
        >
          <X />
        </button>
        <h2>Spilleregler</h2>
        <p>
          Tryk på et ord, når kongen siger det. Tryk igen for at fjerne
          markeringen. Ved fx ”Krig/-en” tæller både ”krig” og ”krigen”.
        </p>
        <p>
          Du får bingo, når alle ordene på en vandret, lodret eller diagonal
          linje er markeret. Der skal være mindst to ord på linjen. Spring
          felterne med illustrationer over.
        </p>
        <p>
          Prikkerne viser odds. Grøn er lave odds, gul er højere odds og pink er
          jackpot. Alle ord tæller lige meget.
        </p>
        <p>
          Brug ”Tilføj plade” for at spille på flere plader. Markér ordene på
          hver plade for sig. Linket deler alle dine plader uden markeringer.
        </p>
      </dialog>
    </>
  );
}
