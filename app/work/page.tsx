import type { Metadata } from "next";
import Link from "next/link";
import { colours } from "@/components/colours";
import { Ink } from "@/components/Ink";
import { Mini } from "@/components/Mini";
import { GROUPS, project } from "@/lib/site";

export const metadata: Metadata = {
  title: "Things I've built",
  description: "Agent systems, workflows, products and open source tools that Luis Padilla has built.",
  alternates: { canonical: "/work" },
};

export default function Work() {
  return (
    <main id="main" className="page" tabIndex={-1}>
      <div className="page-head">
        <Ink as="h1">Things I&apos;ve built</Ink>
        <p className="big">
          Some of these are live, some are open source, and some are private tools I made for myself. Pick one to see how it works.
        </p>
      </div>
      {GROUPS.map((g, i) => (
        <section key={g.name} className="group" aria-labelledby={`g-${i}`}>
          <h2 id={`g-${i}`}>{g.name}</h2>
          <ul>
            {g.ids.map((id, j) => {
              const p = project(id)!;
              return (
                <li key={id}>
                  <Link href={`/work/${id}`} style={colours(id)}>
                    <Mini id={id} size={132} wait={j * 90} />
                    <span className="name">{p.name}</span>
                    <span className="line">{p.line}</span>
                    <span className="kind">{p.kind}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}
