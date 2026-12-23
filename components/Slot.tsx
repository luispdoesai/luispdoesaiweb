import type { ReactNode } from "react";
import { NAMES } from "@/lib/sheet/kit";

/**
 * A square the drawings fill with an object.
 * `detail="fine"` draws the portrait in smaller blocks, so the face is clearer.
 * `build="ask"` waits for the visitor to say yes, and `build="never"` stays a plan.
 */
type Props = { pic: string; detail?: "fine"; build?: "ask" | "never"; label?: boolean; children?: ReactNode };

export function Slot({ pic, detail, build, label, children }: Props) {
  return (
    <div className={pic === "face" ? "slot face" : "slot"} data-pic={pic} data-detail={detail} data-build={build}>
      {label && NAMES[pic] && (
        <div className="lead" aria-hidden="true">
          <svg>
            <path />
            <rect width="9" height="9" />
          </svg>
          <span />
        </div>
      )}
      {label && <p className="count" />}
      {children}
    </div>
  );
}
