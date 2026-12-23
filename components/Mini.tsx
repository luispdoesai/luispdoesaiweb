"use client";
import { useEffect, useRef } from "react";
import { mini } from "@/lib/sheet/mini";

/** A small picture made of blocks. It hops when you point at the link it sits in. */
export function Mini({ id, size, wait = 0 }: { id: string; size: number; wait?: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!cv.current) return;
    const tile = mini(cv.current, id, size, wait);
    const link = cv.current.closest("a");
    link?.addEventListener("pointerenter", tile.hop);
    link?.addEventListener("focus", tile.hop);
    return () => {
      link?.removeEventListener("pointerenter", tile.hop);
      link?.removeEventListener("focus", tile.hop);
      tile.stop();
    };
  }, [id, size, wait]);
  return <canvas ref={cv} className="mini" style={{ width: size, height: size }} aria-hidden="true" />;
}
