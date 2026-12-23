// Every fact and most of the copy on the site lives here.
// Checked against the repos and folders on 22 Dec 2026. Don't add numbers, results or claims that aren't confirmed.
// Voice: first person, whole sentences, plain words, no em dashes, no hype.

export const SITE = "https://www.luispdoesai.com";

/** The calendar on /book. This is the one place the booking link lives. */
export const BOOKING_URL = "https://calendly.com/luispfenlio/new-meeting";
export const GUIDES_URL = "https://beacons.ai/luispdoesai";

export const ME = {
  name: "Luis Padilla",
  title: "I build teams of AI agents.",
  sub: "Each one has a clear job, and I build the pipelines and workflows that put them to work.",
  short:
    "I build AI agents and the systems around them. Some of my work is a live product, some is open source, and some is private tools I made for myself. I care about two things: that a person approves anything that matters, and that somebody ends up using what I build.",
  hello:
    "If you have something to build, or a process you want off your plate, pick a time and we'll go through it. If I'm not the right person, I'll tell you.",
};

export const SOCIAL = [
  { label: "Guides", href: GUIDES_URL },
  { label: "Instagram", href: "https://instagram.com/LuisPDoesAI" },
  { label: "TikTok", href: "https://www.tiktok.com/@luispdoesai" },
  { label: "YouTube", href: "https://www.youtube.com/@luispdoesai" },
  { label: "GitHub", href: "https://github.com/luispdoesai" },
];

export const WHAT = [
  {
    pic: "agent",
    name: "Agent systems",
    text: "I give each agent one job, written rules and someone to check its work. Anything that matters waits for a person to say yes.",
    to: "factory",
    see: "See the agent factory",
  },
  {
    pic: "pipeline",
    name: "Pipelines",
    text: "The code guides the AI, and not the other way around. My video editor works that way: a raw take goes in, and a finished video comes out.",
    to: "editor",
    see: "See the video editor",
  },
  {
    pic: "workflows",
    name: "Workflows",
    text: "If you do a task the same way every week, it shouldn't need you anymore. I connect the tools you already use so it runs on its own.",
    to: "workflows",
    see: "See the workflow demo",
  },
  {
    pic: "magnet",
    name: "Sales",
    text: "Anyone can build a product now, so I care about whether somebody wants it. I build tools for sales calls and replies, and over 800 people have asked for the guides I share.",
    to: "salescoach",
    see: "See AI Sales Coach",
  },
] as const;

export const LEADS = {
  id: "leads",
  name: "Over 800 people",
  line: "That's how many have asked for the guides I share on social media.",
  story:
    "I make them to help other people learn, and I send out a newsletter too. There are 800 blocks in this picture, and each one is a person who asked.",
};

export type Project = {
  id: string;
  name: string;
  kind: string;
  line: string;
  story: string;
  /** What happens, step by step. */
  how: string[];
  detail: string;
  made: string;
  href?: string;
  link?: string;
  /** A few lines of real code, for projects whose repo is private. */
  code?: { title: string; text: string };
  /** False when the project only has a small tile, not a large object. */
  big: boolean;
};

export const PROJECTS: Project[] = [
  {
    id: "fenlio",
    name: "Fenlio",
    kind: "Live product",
    line: "A coaching app for trainers and gyms, with an AI agent called Fen.",
    story: "Fen drafts the check-in replies, the nudges and the program changes. The coach reads them and decides what goes out.",
    how: [
      "Fen writes a draft, like a reply to a client's weekly check-in.",
      "The coach reads it, and changes anything that doesn't sound right.",
      "It goes out when the coach says yes, and not before.",
    ],
    detail: "It's a web app, with a mobile app in the same codebase.",
    made: "Next.js, TypeScript, Postgres",
    href: "https://www.fenlio.io",
    link: "Visit fenlio.io",
    big: true,
  },
  {
    id: "factory",
    name: "The agent factory",
    kind: "Agent system",
    line: "Five AI agents that build Fenlio with me.",
    story:
      "The lead hands each change to an architect, a builder, a tester and a reviewer. The agent that writes the code never gets to approve it.",
    how: [
      "The lead talks to me and decides what needs to change.",
      "The architect reads the code and writes a brief for everyone else.",
      "The builder follows the brief, and stops to say so if the brief is wrong.",
      "The tester and the reviewer check work they didn't write.",
      "Every change passes a final gate, and the risky ones wait for me.",
    ],
    detail: "It's private, and it works on a live product.",
    made: "Claude Code agents and skills",
    big: true,
  },
  {
    id: "workflows",
    name: "The workflow demo",
    kind: "Demo",
    line: "A new lead comes in, and an agent works out what to do with it.",
    story:
      "This is a demo I built for a made-up company. Strong leads get a written reply and a CRM entry. Warm ones go to the CRM, and the rest are logged.",
    how: [
      "A lead comes in, and the agent works out how good it is.",
      "Each kind of lead follows its own path, with steps you can read.",
      "Every run is logged, so you can see what happened and why.",
    ],
    detail:
      "It's private, and it isn't running for a real company. I designed it so it could hold workflows for several businesses and keep each one's data apart.",
    made: "n8n, Claude, Python, Postgres and Qdrant",
    big: true,
  },
  {
    id: "salescoach",
    name: "AI Sales Coach",
    kind: "Open source",
    line: "It finds out what your winning sales calls did that the losing ones didn't.",
    story:
      "It transcribes your calls and measures things like talk time in plain code. Then Claude scores each call, and it has to quote the exact words behind every score.",
    how: [
      "You drop in your recordings, and it writes down who said what.",
      "Plain code measures talk time, questions, and the silence after you say the price.",
      "Claude grades each skill against your own scorecard. If it can't quote the call, it can't give a score.",
      "It compares the calls you won with the ones you lost, and you can practise against tough buyers.",
    ],
    detail: "It's open source under MIT, with a demo made of 14 invented calls.",
    made: "Python, Claude, Gemini",
    href: "https://github.com/luispdoesai/SalesCoach",
    link: "See it on GitHub",
    big: true,
  },
  {
    id: "openfunnel",
    name: "OpenFunnel",
    kind: "Open source",
    line: "You can build a mobile quiz, host it yourself and keep every lead.",
    story:
      "It's a builder for quizzes and landing pages. You put the steps together, collect the answers and pass each lead to the tools you already use.",
    how: [
      "You start from a template, or put the screens together from blocks.",
      "The next question can depend on the last answer.",
      "Each lead is saved with the ad or link it came from.",
      "It goes to your own files or database, and on to your other tools.",
    ],
    detail: "It's open source under AGPL.",
    made: "JavaScript, Bun",
    href: "https://github.com/luispdoesai/openFunnel",
    link: "See it on GitHub",
    big: true,
  },
  {
    id: "codon",
    name: "Codon",
    kind: "Health dashboard",
    line: "A health dashboard built around a 3D body and a DNA helix.",
    story: "You pick an organ on the body, follow your trends, enter lab results, and ask an AI coach that sees the same data you do.",
    how: [
      "You pick a part of the body to see the numbers that belong to it.",
      "Lab results go in next to them, so the trends sit in one place.",
      "The AI coach answers from the same data that's on your screen.",
    ],
    detail: "It's private, and it runs on my own computer.",
    made: "Node, SQLite, three.js",
    big: true,
  },
  {
    id: "world",
    name: "Factory World",
    kind: "Interactive 3D",
    line: "I made a small block world so I can watch those agents work.",
    story: "Each agent is a little block person. They read at the bookshelf, hammer at the build site and go to bed when their turn ends.",
    how: [
      "When an agent starts a job, its block person gets up and walks to the right spot.",
      "A DNA helix gains one block for every file they edit that day.",
      "It records what kind of work is happening, and never what the work says.",
    ],
    detail: "It's private, and every texture in it is drawn in code.",
    made: "three.js",
    big: true,
  },
  {
    id: "editor",
    name: "The video editor",
    kind: "Personal tool",
    line: "I record a take, and Claude edits the video.",
    story:
      "It writes down everything I said, cuts the pauses and the parts I mess up, adds captions and sound, and renders the finished vertical video.",
    how: [
      "It writes down every word I said, and when I said it.",
      "It cuts the pauses, the repeats and the parts I got wrong.",
      "It adds captions and sound, and renders the finished video.",
    ],
    detail: "It's private, and I use it for my own videos.",
    made: "Python, ffmpeg, Claude Code",
    big: true,
  },
  {
    id: "salifly",
    name: "Salifly",
    kind: "Browser extension",
    line: "A side panel that drafts replies for salespeople.",
    story: "It reads the sales conversation on the page and drafts replies the rep can use or change.",
    how: [
      "It sits next to the inbox or CRM you already have open.",
      "It reads the conversation in that tab and drafts three replies.",
      "You pick one, change it, or write your own.",
    ],
    detail: "The public repo is a showcase, with the private parts left out.",
    made: "TypeScript, React, Supabase",
    href: "https://github.com/luispdoesai/Salifly-public",
    link: "See the showcase",
    big: false,
  },
  {
    id: "access",
    name: "Access Connect",
    kind: "Self-hosted tool",
    line: "It lets an agency ask a client for account access without sharing passwords.",
    story: "The agency sends one link. Each client signs in to their own Google or Meta account and grants access there.",
    how: [
      "The agency picks what it needs, and whether it needs to manage or only view.",
      "The client opens one link and signs in to their own account.",
      "The client grants the access there. Nobody sends a password.",
    ],
    detail: "It's private for now.",
    made: "Next.js and Supabase",
    code: {
      title: "How access can be granted",
      text: 'type GrantMode =\n  | "automatic"\n  | "semi_automatic"\n  | "manual"\n\ntype PermissionMode = "manage" | "view"',
    },
    big: false,
  },
  {
    id: "aci",
    name: "ACI",
    kind: "Template",
    line: "A folder that gives an AI assistant a memory of you.",
    story: "Plain Markdown files hold your background, your voice and how you work, so a new chat doesn't start from nothing.",
    how: [
      "You fill in a few files about who you are and how you work.",
      "Your assistant reads them before it does anything.",
      "Separate engines handle content, email and research, with scripts for the mechanical parts.",
      "When it gets something wrong, the mistake is written down, so it can avoid it next time.",
    ],
    detail: "It's short for AI Contextualized Infrastructure.",
    made: "Markdown, Python",
    href: "https://github.com/luispdoesai/ACI",
    link: "See it on GitHub",
    big: false,
  },
  {
    id: "darcads",
    name: "DarcAds",
    kind: "Open source",
    line: "It turns a product link or a story idea into a short video.",
    story: "It writes the script, puts the scenes together and adds captions, from a small web studio on your own computer.",
    how: [
      "You give it a product link or a story idea.",
      "It writes the script and splits it into scenes.",
      "It puts the video together with captions, and you can run it from the studio or the command line.",
    ],
    detail: "It's open source under MIT. The AI video models need your own provider key.",
    made: "Python, ffmpeg",
    href: "https://github.com/luispdoesai/DarcAds",
    link: "See it on GitHub",
    big: false,
  },
];

export const project = (id: string) => PROJECTS.find((p) => p.id === id);

/** The projects that get a full section on the home page, in order. "leads" is the 800 blocks. */
export const HOME = ["fenlio", "factory", "workflows", "editor", "leads", "salescoach"] as const;

export const GROUPS = [
  { name: "Agents and workflows", ids: ["factory", "workflows"] },
  { name: "Products and apps", ids: ["fenlio", "codon", "access"] },
  { name: "On GitHub, for anyone to look at", ids: ["salescoach", "openfunnel", "darcads", "aci", "salifly"] },
  { name: "Things I made for myself", ids: ["world", "editor"] },
];

/** Next project in the list. Projects with a large object lead to another one that has one, so the dots have somewhere to go. */
export function after(p: Project) {
  const row = p.big ? PROJECTS.filter((q) => q.big) : PROJECTS;
  return row[(row.indexOf(p) + 1) % row.length];
}

// Short pieces of the private projects. The factory lines are quoted from the agents' own instructions, and the
// workflow steps are the real step names. Nothing here holds customer data, keys or addresses.
export const PEEKS = {
  factory: [
    ["Lead", "You hold the goal, talk to the operator, and decide."],
    ["Architect", "You read so that nobody after you has to: the builder, tester and reviewer work from your brief alone."],
    ["Builder", "When the brief is wrong or cannot work, stop and report it; do not invent a new plan."],
    ["Tester", 'You did not write this code. Judge it from the brief\'s "Done when", not from what the code seems to intend.'],
    ["Reviewer", "You did not write this code and you are its last reader before production. Assume there is a bug and look for it."],
  ],
  workflows: [
    ["Strong lead", ["QualifyLead", "GenerateReplyEmail", "SendEmailHotLead", "CrmCreateHotLead", "LogMetricsHotLead"]],
    ["Warm lead", ["QualifyLead", "CrmCreateWarmLead", "LogMetricsWarmLead"]],
    ["Not a fit", ["QualifyLead", "LogMetricsDiscard"]],
  ] as [string, string[]][],
  codon: [
    ["Brain", "Sleep, mood and stress"],
    ["Heart", "Heart rate, HRV and lipids"],
    ["Blood", "Glucose, iron and blood count"],
    ["Gut", "Food and fiber"],
    ["Muscles", "Training, protein and body composition"],
  ],
  world: [
    ["Reading", "It stands at the bookshelf with a book open."],
    ["Building", "It hammers at the build site, and the DNA helix gains a block for each file it edits."],
    ["Done", "It goes to bed until its next turn."],
  ],
};
