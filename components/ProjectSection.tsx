import Link from "next/link";
import { GUIDES_URL, LEADS, project } from "@/lib/site";
import { colours } from "./colours";
import { Ink } from "./Ink";
import { Part } from "./Part";
import { Slot } from "./Slot";

/** A project on the home page: its object on one side, and what it is on the other. */
export function ProjectSection({ id }: { id: string }) {
  const p = project(id);
  const { name, line, story } = p ?? LEADS;
  return (
    <section className="project" id={id} aria-labelledby={`t-${id}`} style={colours(id)}>
      <Slot pic={id} label />
      <div className="words">
        <Ink as="h2" id={`t-${id}`} tone={id}>
          {name}
        </Ink>
        <p className="big">{line}</p>
        <p className="story">{story}</p>
        <Part id={id} />
        {p ? (
          <p className="acts">
            <Link className="btn tint" href={`/work/${id}`}>
              How it works
            </Link>
            {p.href && (
              <a className="quiet" href={p.href} target="_blank" rel="noopener">
                {p.link}
              </a>
            )}
          </p>
        ) : (
          <p className="acts">
            <a className="btn tint" href={GUIDES_URL} target="_blank" rel="noopener">
              Get the guides
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
