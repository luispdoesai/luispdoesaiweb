import type { CSSProperties } from "react";
import { LOOK } from "@/lib/sheet/kit";

/** A project's dark, middle and light colours, as the CSS variables the stylesheet reads. */
export const colours = (id: string) => ({ "--d": LOOK[id][1], "--c": LOOK[id][2], "--l": LOOK[id][3] }) as CSSProperties;
export const vars = (v: Record<string, string | number>) => v as CSSProperties;
