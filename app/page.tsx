import Image from "next/image";
import Link from "next/link";
import { Ask } from "@/components/Ask";
import { colours } from "@/components/colours";
import { Ink } from "@/components/Ink";
import { Mini } from "@/components/Mini";
import { ProjectSection } from "@/components/ProjectSection";
import { Slot } from "@/components/Slot";
import { Stage } from "@/components/Stage";
import { HOME, ME, PROJECTS, WHAT } from "@/lib/site";

export default function Home() {
  return (
    <>
      <main id="main" tabIndex={-1}>
        <section className="hero">
          <Ink as="h1">{ME.title}</Ink>
          <Slot pic="hero" build="ask" />
          <div className="intro">
            <p className="big">{ME.sub}</p>
            <p className="acts">
              <Link className="btn" href="/book">
                Book a time
              </Link>
              <Link className="quiet" href="/work">
                See what I&apos;ve built
              </Link>
            </p>
          </div>
          <Ask />
        </section>

        <section className="what" id="what" aria-labelledby="what-title">
          <Ink as="h2" id="what-title">
            What I do
          </Ink>
          <ul>
            {WHAT.map((w, i) => (
              <li key={w.name}>
                <Link className="tile" href={`/work/${w.to}`} style={colours(w.pic)}>
                  <Mini id={w.pic} size={168} wait={i * 160} />
                  <h3>{w.name}</h3>
                  <p>{w.text}</p>
                  <span className="quiet">{w.see}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="index" aria-labelledby="index-title">
          <Ink as="h2" id="index-title">
            Things I&apos;ve built
          </Ink>
          <ul>
            {PROJECTS.map((p, i) => (
              <li key={p.id}>
                <Link href={`/work/${p.id}`}>
                  <Mini id={p.id} size={138} wait={i * 60} />
                  <span>{p.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {HOME.map((id) => (
          <ProjectSection key={id} id={id} />
        ))}

        <section className="end" aria-labelledby="about-title">
          <Slot pic="face" detail="fine">
            <Image src="/luis-blocks-fine.png" width={800} height={800} alt="A portrait of Luis Padilla, built from gray blocks" />
          </Slot>
          <div className="words">
            <Ink as="h2" id="about-title">
              I&apos;m Luis.
            </Ink>
            <p>{ME.short}</p>
            <p className="big talk-line">{ME.hello}</p>
            <p className="acts">
              <Link className="btn" href="/book">
                Book a time
              </Link>
              <Link className="quiet" href="/about">
                More about me
              </Link>
            </p>
          </div>
        </section>
      </main>
      <Stage />
    </>
  );
}
