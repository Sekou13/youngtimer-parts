import { Barlow, Barlow_Condensed, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import AuthNav from "../components/AuthNav";

const body = Barlow({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-body" });
const title = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-title" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-mono" });

export const metadata = {
  title: "Youngtimer Parts",
  description: "La marketplace des pièces pour youngtimers.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${body.variable} ${title.variable} ${mono.variable}`}>
      <body>
        <header className="hd">
          <a href="/" className="logo">Youngtimer Parts</a>
          <nav className="nav">
            <a href="/annonces">Annonces</a>
            <a href="#">Forum</a>
            <AuthNav />
          </nav>
          <a href="/publier" className="btn hd-btn">
            Publier<span className="hide-sm">&nbsp;une annonce</span>
          </a>
        </header>
                {children}
        <footer className="ft">
          <span>© 2026 Youngtimer Parts</span>
          <nav aria-label="Informations légales">
            <a href="/mentions-legales">Mentions légales</a>
            <a href="/confidentialite">Confidentialité</a>
            <a href="/cgu">Conditions d'utilisation</a>
          </nav>
        </footer>
      </body>
    </html>
  );
}