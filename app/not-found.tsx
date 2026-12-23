import type { Metadata } from "next";
import Link from "next/link";
import { Ink } from "@/components/Ink";
import { Slot } from "@/components/Slot";
import { Stage } from "@/components/Stage";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <main id="main" tabIndex={-1}>
        <section className="hero">
          <Ink as="h1">This page never got built.</Ink>
          <Slot pic="hero" build="never" />
          <div className="intro">
            <p className="big">The address might be wrong, or it was part of my old site.</p>
            <p className="acts">
              <Link className="btn" href="/">
                Go to the home page
              </Link>
              <Link className="quiet" href="/work">
                See what I&apos;ve built
              </Link>
            </p>
          </div>
        </section>
      </main>
      <Stage />
    </>
  );
}
