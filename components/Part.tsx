"use client";
// One thing to try per project. Facts come from lib/site.ts, and anything invented is labelled as an example.
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PEEKS } from "@/lib/site";
import { NAMES, calm, hook, picked, rnd } from "@/lib/sheet/kit";
import { colours, vars } from "./colours";

const TEAM = ["#33343c", "#2f66cf", "#1f9a59", "#e2a52a", "#d6432f"];

/** Tells the drawing which part of the object to light up. */
function useShow(id: string, n: number) {
  useEffect(() => {
    picked[id] = n;
    hook.wake();
  }, [id, n]);
}

/** One picked at a time. It walks through them once by itself, until you touch it. */
function usePicker(id: string, count: number) {
  const box = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [mine, setMine] = useState(false);
  useShow(id, n);
  useEffect(() => {
    const el = box.current;
    if (!el || mine || calm.matches) return;
    let timer = 0;
    let step = 0;
    const eye = new IntersectionObserver(
      ([e]) => {
        clearInterval(timer);
        if (!e.isIntersecting) return;
        timer = window.setInterval(() => {
          step++;
          setN(step % count);
          if (step === count) {
            clearInterval(timer);
            eye.disconnect();
          }
        }, 3000);
      },
      { threshold: 0.9 },
    );
    eye.observe(el);
    return () => {
      clearInterval(timer);
      eye.disconnect();
    };
  }, [mine, count]);
  const pick = (i: number) => {
    setMine(true);
    setN(i);
  };
  return { n, mine, pick, box: { ref: box, onPointerEnter: () => setMine(true), onFocus: () => setMine(true) } };
}
type Picker = ReturnType<typeof usePicker>;

function Box({
  id,
  title,
  picker,
  className = "",
  children,
}: {
  id: string;
  title: string;
  picker?: Picker;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`part ${className}`} style={colours(id)} {...picker?.box}>
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function Keys({
  names,
  picker,
  className = "",
  make,
}: {
  names: string[];
  picker: Picker;
  className?: string;
  make?: (name: string, i: number) => ReactNode;
}) {
  return (
    <div className={`keys ${className}`} role="group">
      {names.map((name, i) => (
        <button
          key={name}
          type="button"
          className={i < picker.n ? "key past" : "key"}
          aria-pressed={i === picker.n}
          onClick={() => picker.pick(i)}
        >
          {make ? make(name, i) : name}
        </button>
      ))}
    </div>
  );
}

/** All the texts share one space, so the box doesn't change height as you pick. */
function Swap({ picker, items }: { picker: Picker; items: ReactNode[] }) {
  return (
    <div className="swap" aria-live={picker.mine ? "polite" : undefined}>
      {items.map((item, i) => (
        <div key={i} className={i === picker.n ? "on" : ""}>
          {item}
        </div>
      ))}
    </div>
  );
}

function Plain({ id, title, items }: { id: string; title: string; items: string[][] }) {
  const picker = usePicker(id, items.length);
  return (
    <Box id={id} title={title} picker={picker}>
      <Keys names={items.map((i) => i[0])} picker={picker} />
      <Swap
        picker={picker}
        items={items.map((i) => (
          <p key={i[0]}>{i[1]}</p>
        ))}
      />
    </Box>
  );
}

const Face = ({ colour }: { colour: string }) => (
  <span className="bot" aria-hidden="true" style={vars({ "--r": colour })}>
    <i />
    <i />
  </span>
);

function Factory() {
  const picker = usePicker("factory", 5);
  return (
    <Box id="factory" title="What each agent is told" picker={picker}>
      <Keys
        names={NAMES.factory}
        picker={picker}
        make={(name, i) => (
          <span className="who">
            <Face colour={TEAM[i]} />
            {name}
          </span>
        )}
      />
      <Swap
        picker={picker}
        items={PEEKS.factory.map(([who, text]) => (
          <p key={who} className="quote">{`“${text}”`}</p>
        ))}
      />
    </Box>
  );
}

const SAY: Record<string, string> = {
  QualifyLead: "Works out how good the lead is",
  GenerateReplyEmail: "Writes the reply",
  SendEmailHotLead: "Sends it",
  CrmCreateHotLead: "Adds them to the CRM",
  CrmCreateWarmLead: "Adds them to the CRM",
  LogMetricsHotLead: "Logs what happened",
  LogMetricsWarmLead: "Logs what happened",
  LogMetricsDiscard: "Logs it and stops there",
};
function Workflows() {
  const picker = usePicker("workflows", 3);
  return (
    <Box id="workflows" title="Where a new lead goes" picker={picker}>
      <Keys names={NAMES.workflows} picker={picker} />
      <Swap
        picker={picker}
        items={PEEKS.workflows.map(([kind, steps]) => (
          <ol key={kind} className="flow">
            {steps.map((step, i) => (
              <li key={step} style={vars({ "--i": i })}>
                <b>{SAY[step]}</b>
                <code>{step}</code>
              </li>
            ))}
          </ol>
        ))}
      />
    </Box>
  );
}

const DRAFTS = [
  "You got all three sessions in this week. How did the last one feel?",
  "Good week. Do you want to keep Friday lighter so your legs can recover?",
  "I saw you missed Thursday. Is there a better day for it?",
];
function Fenlio() {
  const [n, setN] = useState(0);
  const [sent, setSent] = useState(false);
  useShow("fenlio", +sent);
  const next = () => setN((n + 1) % DRAFTS.length);
  return (
    <Box id="fenlio" title="Fen wrote this. Should it go out?" className={sent ? "sent" : ""}>
      <p className="draft">{DRAFTS[n]}</p>
      <p className="state" role="status">
        {sent ? "Sent, because the coach said yes" : "Waiting for the coach"}
      </p>
      <div className="row">
        <button
          type="button"
          className="btn"
          onClick={() => {
            if (sent) next();
            setSent(!sent);
          }}
        >
          {sent ? "Show me the next one" : "Send it"}
        </button>
        {!sent && (
          <button type="button" className="key" onClick={next}>
            Try another
          </button>
        )}
      </div>
      <p className="note">This is an example, not a real client.</p>
    </Box>
  );
}

const CALL = Array.from({ length: 44 }, (_, i) => ({
  you: Math.sin(i * 0.52) + Math.sin(i * 0.23) > 0.1,
  h: (0.25 + rnd(i + 3) * 0.75).toFixed(2),
}));
function SalesCoach() {
  const picker = usePicker("salescoach", 3);
  const texts = [
    "It writes down every word of the call and who said it.",
    "Plain code measures things like talk time, so the numbers don't depend on the AI.",
    "Claude scores the call, and it has to quote the exact words behind every score.",
  ];
  return (
    <Box id="salescoach" title="What happens to a call" picker={picker}>
      <div className="talk" aria-hidden="true" data-step={picker.n}>
        {CALL.map((c, i) => (
          <i key={i} className={c.you ? "you" : ""} style={vars({ "--h": c.h, "--i": i })} />
        ))}
      </div>
      <Keys names={NAMES.salescoach} picker={picker} />
      <Swap
        picker={picker}
        items={texts.map((t) => (
          <p key={t}>{t}</p>
        ))}
      />
    </Box>
  );
}

const QUIZ = [
  { ask: "What do you keep doing by hand?", answers: ["Answering leads", "Moving data around", "Something else"] },
  { ask: "Who should say yes before it goes out?", answers: ["Me", "Someone on my team", "I'm not sure yet"] },
];
function OpenFunnel() {
  const [n, setN] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useShow("openfunnel", n);
  // The button that was pressed is gone, so keyboard focus moves to the next question.
  useEffect(() => {
    if (moved.current) stage.current?.querySelector<HTMLElement>("button, a")?.focus({ preventScroll: true });
  }, [n]);
  const go = (i: number) => {
    moved.current = true;
    setN(i);
  };
  return (
    <Box id="openfunnel" title="Try a short one">
      <div className="prog" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <i key={i} className={i <= n ? "on" : ""} />
        ))}
      </div>
      <div className="quiz" ref={stage} aria-live="polite">
        {n < QUIZ.length ? (
          <>
            <p className="question">{QUIZ[n].ask}</p>
            <div className="opts">
              {QUIZ[n].answers.map((a) => (
                <button key={a} type="button" className="key" onClick={() => go(n + 1)}>
                  {a}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="question">If you want one of these for your business, let&apos;s work together.</p>
            <div className="row">
              <Link className="btn" href="/book">
                Book a time
              </Link>
              <button type="button" className="key" onClick={() => go(0)}>
                Start again
              </button>
            </div>
          </>
        )}
      </div>
      <p className="note">It&apos;s an example of what you can build. Nothing you pick is saved.</p>
    </Box>
  );
}

const TAKE: [string, boolean][] = [
  ["So ", false],
  ["um, ", true],
  ["I record, ", true],
  ["I record a take and ", false],
  ["uh, ", true],
  ["Claude edits the video.", false],
];
function Editor() {
  const [done, setDone] = useState(false);
  useShow("editor", +done);
  return (
    <Box id="editor" title="What I say, and what you hear" className={done ? "done" : ""}>
      <div className="film" aria-hidden="true">
        {TAKE.map(([text, cut], i) => (
          <span key={i} className={cut ? "x" : ""} style={vars({ "--n": text.length })}>
            {[...text].map((_, j) => (
              <i key={j} style={vars({ "--h": (0.2 + rnd(i * 40 + j) * 0.8).toFixed(2) })} />
            ))}
          </span>
        ))}
      </div>
      <p className="cut">
        {TAKE.map(([text, cut], i) => (
          <span key={i} className={cut ? "x" : ""}>
            {text}
          </span>
        ))}
      </p>
      <div className="row">
        <button type="button" className="btn" onClick={() => setDone(!done)}>
          {done ? "Put it back" : "Cut the mess"}
        </button>
      </div>
      <p className="note">This is an example line.</p>
    </Box>
  );
}

export function Part({ id }: { id: string }) {
  switch (id) {
    case "fenlio":
      return <Fenlio />;
    case "factory":
      return <Factory />;
    case "workflows":
      return <Workflows />;
    case "salescoach":
      return <SalesCoach />;
    case "openfunnel":
      return <OpenFunnel />;
    case "editor":
      return <Editor />;
    case "codon":
      return <Plain id="codon" title="What each part of the body shows" items={PEEKS.codon} />;
    case "world":
      return <Plain id="world" title="What you see when an agent is" items={PEEKS.world} />;
    default:
      return null;
  }
}
