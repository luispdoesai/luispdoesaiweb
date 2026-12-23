import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { colours } from "@/components/colours";
import { Ink } from "@/components/Ink";
import { Mini } from "@/components/Mini";
import { Slot } from "@/components/Slot";
import { Stage } from "@/components/Stage";
import { ME } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Luis Padilla builds AI agents, and the systems around them. This is how he works and what he cares about.",
  alternates: { canonical: "/about" },
};

const HOW = [
  {
    pic: "workflows",
    name: "I start with the work",
    text: "I look at what you keep repeating before I pick a tool. Sometimes the answer is a simple workflow, and you don't need an agent at all.",
  },
  {
    pic: "agent",
    name: "Each agent gets one job",
    text: "It has written rules, and something else checks its work. That makes it easier to see what went wrong when something does.",
  },
  {
    pic: "salescoach",
    name: "The code does the counting",
    text: "Plain code handles the numbers and the steps that never change. The AI does the parts that need judgment.",
  },
  {
    pic: "magnet",
    name: "Somebody has to want it",
    text: "Over 800 people have asked for the guides I share on social media. I think about who something is for before I build it.",
  },
];

export default function About() {
  return (
    <>
      <main id="main" tabIndex={-1}>
        <section className="end first">
          <Slot pic="face">
            <Image src="/luis-blocks.png" width={600} height={600} alt="A portrait of Luis Padilla, built from gray blocks" />
          </Slot>
          <div className="words">
            <Ink as="h1">I&apos;m Luis.</Ink>
            <p className="big">I build AI agents, and the systems around them that make them useful.</p>
            <p className="story">
              I&apos;ve spent the last two years learning how these tools really work by building things with them. Some of it is a live
              product, some of it is open source, and some of it is private tools I made for myself.
            </p>
            <p className="story">
              I care about two things. A person should approve anything that matters, and somebody should end up using what I build.
            </p>
            <p className="acts">
              <Link className="btn" href="/book">
                Book a time
              </Link>
              <Link className="quiet" href="/work">
                See what I&apos;ve built
              </Link>
            </p>
          </div>
        </section>

        <section className="what" aria-labelledby="how-title">
          <Ink as="h2" id="how-title">
            How I work
          </Ink>
          <ul>
            {HOW.map((h, i) => (
              <li key={h.name}>
                <div className="tile" style={colours(h.pic)}>
                  <Mini id={h.pic} size={150} wait={i * 160} />
                  <h3>{h.name}</h3>
                  <p>{h.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="next" aria-labelledby="start-title">
          <Slot pic="hero" />
          <div className="words">
            <Ink as="h2" id="start-title">
              Do you want to work with me?
            </Ink>
            <p className="big">{ME.hello}</p>
            <p className="acts">
              <Link className="btn" href="/book">
                Book a time
              </Link>
            </p>
          </div>
        </section>
      </main>
      <Stage />
    </>
  );
}
