// Starts the drawings for the page that is open now, and stops them when the visitor leaves it.
import { hook, root } from "./kit";

export async function start(stage, say, signal) {
  const main = document.getElementById("main");
  const slots = [...main.querySelectorAll("[data-pic]")];
  hook.reset();
  root.removeAttribute("data-flat");
  if (!slots.length) return;
  const canvas = () => {
    const cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    stage.append(cv);
    return cv;
  };
  const stop = new AbortController();
  signal.addEventListener("abort", () => stop.abort());
  // Without WebGL the page still works: the empty slots close up and the words stay.
  const fail = () => {
    stop.abort();
    stage.replaceChildren();
    root.setAttribute("data-flat", "");
  };
  try {
    const [{ dots }, { blocks }, { labels }] = await Promise.all([import("./dots"), import("./blocks"), import("./labels")]);
    if (signal.aborted) return;
    signal.addEventListener("abort", () => stage.replaceChildren());
    const shared = { main, slots, signal: stop.signal, fail };
    dots({ cv: canvas(), ...shared });
    blocks({ cv: canvas(), say, ...shared });
    labels(shared);
    hook.wake();
  } catch (e) {
    if (signal.aborted) return;
    console.warn("The drawings couldn't start, so the page is showing the words only.", e);
    fail();
  }
}
