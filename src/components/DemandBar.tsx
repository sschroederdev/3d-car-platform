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
          Email me when 1952-53 cars are added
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
        {clicked && !PREORDER ? "Not for sale yet" : "$15 printable color diagram"}
      </button>
    </div>
  );
}
