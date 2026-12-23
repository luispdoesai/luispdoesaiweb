"use client";
import { useEffect, useRef } from "react";
import { ink } from "@/lib/sheet/ink";
import { titleInks } from "@/lib/sheet/kit";

/** A heading whose colour fills in as dots. `tone` is a project id, or "hero" for the main colours. */
export function Ink({ as: Tag, tone = "hero", id, children }: { as: "h1" | "h2"; tone?: string; id?: string; children: string }) {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = h.current;
    if (!el) return;
    const made = ink(el, titleInks(tone));
    if (!made) {
      el.style.color = titleInks(tone)[0];
      return;
    }
    // Say yes on the home page, and the title runs through its colours once.
    if (Tag === "h1") addEventListener("sheet-yes", made.surge);
    return () => {
      removeEventListener("sheet-yes", made.surge);
      made.stop();
    };
  }, [tone, Tag]);
  return (
    <Tag ref={h} id={id} className="ink" style={{ "--first": titleInks(tone)[0] } as React.CSSProperties}>
      <span className="inkt">{children}</span>
    </Tag>
  );
}
