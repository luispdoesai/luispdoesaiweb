import type { Metadata, Viewport } from "next";
import { DM_Mono, Host_Grotesk, Newsreader } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ME, SITE } from "@/lib/site";
import "./globals.css";

const head = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-head" });
const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-sans" });
const mono = DM_Mono({ subsets: ["latin"], weight: "400", variable: "--font-mono", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${ME.name} | ${ME.title}`, template: `%s | ${ME.name}` },
  description: `I design agent systems, and the pipelines and workflows that put them to work. See what I've built, or book a time.`,
  openGraph: { type: "website", siteName: ME.name, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { colorScheme: "only light", themeColor: "#ffffff" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${head.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to the page
        </a>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
