"use client";
import { useEffect, useRef } from "react";
import { start } from "@/lib/sheet/start";

/** The two canvases that draw into every slot on the page. Put one at the end of each page that has slots. */
export function Stage() {
  const stage = useRef<HTMLDivElement>(null);
  const say = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stop = new AbortController();
    start(stage.current, say.current, stop.signal);
    return () => stop.abort();
  }, []);
  return (
    <>
      <div ref={stage} className="stage" />
      <div ref={say} className="say" role="status" />
    </>
  );
}
