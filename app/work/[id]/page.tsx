import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { colours, vars } from "@/components/colours";
import { Ink } from "@/components/Ink";
import { Mini } from "@/components/Mini";
import { Part } from "@/components/Part";
import { Slot } from "@/components/Slot";
import { Stage } from "@/components/Stage";
import { PROJECTS, after, project } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => PROJECTS.map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = project((await params).id);
  return p ? { title: p.name, description: `${p.line} ${p.story}`, alternates: { canonical: `/work/${p.id}` } } : {};
}

export default async function ProjectPage({ params }: Props) {
  const p = project((await params).id);
  if (!p) notFound();
  const next = after(p);
  const facts = [
    ["What it is", p.kind],
    ["Made with", p.made],
    ["Good to know", p.detail],
  ];
  return (
    <>
      <main id="main" tabIndex={-1}>
        <section className="project" style={colours(p.id)}>
          {p.big ? (
            <Slot pic={p.id} label />
          ) : (
            <div className="slot still">
              <Mini id={p.id} size={420} />
            </div>
          )}
          <div className="words">
            <Ink as="h1" tone={p.id}>
              {p.name}
            </Ink>
            <p className="big">{p.line}</p>
            <p className="story">{p.story}</p>
            <Part id={p.id} />
            {p.href && (
              <p className="acts">
                <a className="btn tint" href={p.href} target="_blank" rel="noopener">
                  {p.link}
                </a>
              </p>
            )}
          </div>
        </section>

        <section className="how" style={colours(p.id)} aria-labelledby="how-title">
          <div>
            <h2 id="how-title">How it works</h2>
            <ol className="flow">
              {p.how.map((step, i) => (
                <li key={step} style={vars({ "--i": i })}>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <dl className="facts">
              {facts.map(([name, text]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
            {p.code && (
              <figure className="code">
                <figcaption>{p.code.title}</figcaption>
                <pre>{p.code.text}</pre>
              </figure>
            )}
          </div>
        </section>

        <section className="next" style={colours(next.id)} aria-labelledby="next-title">
          {p.big && next.big ? (
            <Slot pic={next.id} />
          ) : (
            <div className="slot still">
              <Mini id={next.id} size={300} />
            </div>
          )}
          <div className="words">
            <p className="up-next">Next</p>
            <h2 id="next-title">
              <Link href={`/work/${next.id}`}>{next.name}</Link>
            </h2>
            <p className="big">{next.line}</p>
            <p className="acts">
              <Link className="btn tint" href={`/work/${next.id}`}>
                Open it
              </Link>
              <Link className="quiet" href="/book">
                Book a time
              </Link>
            </p>
          </div>
        </section>
      </main>
      <Stage key={p.id} />
    </>
  );
}
