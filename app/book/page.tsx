import type { Metadata } from "next";
import { Ink } from "@/components/Ink";
import { Slot } from "@/components/Slot";
import { Stage } from "@/components/Stage";
import { BOOKING_URL, ME, SOCIAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a time",
  description: "Book a call with Luis Padilla about building AI systems for your business. Business inquiries only.",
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
            On the call, tell me what your business does and what you need the system to do. If it&apos;s a fit, we&apos;ll agree on
            the next step.
          </p>
          <p className="acts">
            <a className="btn" href={BOOKING_URL} target="_blank" rel="noopener">
              Open the calendar in a new tab
            </a>
          </p>
          <p className="ways-line">For anything else, my guides and posts are here:</p>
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
