import type { Metadata } from "next";
import { Ink } from "@/components/Ink";
import { Slot } from "@/components/Slot";
import { Stage } from "@/components/Stage";
import { BOOKING_URL, ME, SOCIAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a time",
  description: "Pick a time to go through something you want to build with Luis Padilla.",
  alternates: { canonical: "/book" },
};

export default function Book() {
  return (
    <>
      <main id="main" className="book" tabIndex={-1}>
        <div className="words">
          <Ink as="h1">Book a time</Ink>
          <p className="big">{ME.hello}</p>
          <p className="story">
            It helps if you tell me what you keep doing by hand, or what you&apos;re trying to build. You don&apos;t need to prepare
            anything else.
          </p>
          <p className="acts">
            <a className="btn" href={BOOKING_URL} target="_blank" rel="noopener">
              Open the calendar in a new tab
            </a>
          </p>
          <p className="ways-line">You can also find me here:</p>
          <ul className="ways">
            {SOCIAL.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="calendar">
          <iframe src={BOOKING_URL} title="Pick a time on Calendly" />
        </div>
        <Slot pic="hero" />
      </main>
      <Stage />
    </>
  );
}
