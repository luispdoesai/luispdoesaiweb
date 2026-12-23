"use client";
import { useEffect, useState } from "react";
import { hook } from "@/lib/sheet/kit";
import { vars } from "./colours";

/** The robots ask before they build. Nothing on the first screen gets built until the visitor says yes. */
export function Ask() {
  const [yes, setYes] = useState(false);
  useEffect(() => () => void (hook.yes = false), []);
  const flip = () => {
    hook.yes = hook.cheer = !yes;
    if (!yes) dispatchEvent(new Event("sheet-yes"));
    setYes(!yes);
    hook.wake();
  };
  return (
    <div className="ask">
      <span className="bot" aria-hidden="true" style={vars({ "--r": "#2f66cf" })}>
        <i />
        <i />
      </span>
      <span aria-live="polite">{yes ? "Thanks. We're on it." : "Can we build this?"}</span>
      <button className="btn" type="button" onClick={flip}>
        {yes ? "Take it apart" : "Yes, build it"}
      </button>
    </div>
  );
}
