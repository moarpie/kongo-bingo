import Sky from "./ui/sky";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      process.env.URL ??
      process.env.DEPLOY_PRIME_URL ??
      "http://localhost:3000",
  ),
  title: {
    default: "👑 Kongens Nytårstale Bingo 🥂",
    template: "%s · Kongens Nytårstale Bingo",
  },
  description:
    "Gør Kongens Nytårstale sjovere med bingo! 🎲 Generér en tilfældig bingoplade og spil med familie og venner.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "da_DK",
    title: "👑 Kongens Nytårstale Bingo 🥂",
    description:
      "Gør Kongens Nytårstale sjovere med bingo! 🎲 Generér en tilfældig bingoplade og spil med familie og venner.",
    siteName: "Kongens Nytårstale Bingo",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Kongens Nytårstale Bingo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "👑 Kongens Nytårstale Bingo 🥂",
    description:
      "Gør Kongens Nytårstale sjovere med bingo! 🎲 Generér en tilfældig bingoplade og spil med familie og venner.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="da">
      <body className="antialiased">
        <div className="night">
          <Sky />
          {children}
          <footer className="no-print">
            Odds fra{" "}
            <a href="https://www.odds.dk/kongens-nytaarstale-odds/">Odds.dk</a>
            　✦　Lavet af{" "}
            <a href="https://www.linkedin.com/in/mj-ux/">ham her</a>
          </footer>
        </div>
      </body>
    </html>
  );
}
