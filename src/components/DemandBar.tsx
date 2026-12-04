import { useState } from "react";
import { track } from "../lib/analytics";

// Demand tests from the success metric. Links come from env so they can point at any form or checkout.
const SIGNUP = import.meta.env.VITE_SIGNUP_URL as string | undefined;
const PREORDER = import.meta.env.VITE_PREORDER_URL as string | undefined;

export function DemandBar() {
  const [clicked, setClicked] = useState(false);
  if (!SIGNUP && !PREORDER) return null;
  return (
    <div className="demand">
      {SIGNUP && (
        <a href={SIGNUP} target="_blank" rel="noreferrer" onClick={() => track("signup_click")}>
          Want 1952-53 next? Get notified
        </a>
      )}
      <button
        type="button"
        onClick={() => {
          track("preorder_click");
          setClicked(true);
          if (PREORDER) window.open(PREORDER, "_blank");
        }}
      >
        {clicked && !PREORDER ? "Noted. Not available yet." : "$15 printable color diagram"}
      </button>
    </div>
  );
}
