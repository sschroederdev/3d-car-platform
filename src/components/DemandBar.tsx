import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { track } from "../lib/analytics";

// Demand tests from the success metric. Links come from env so they can point at any form or checkout.
const SIGNUP = import.meta.env.VITE_SIGNUP_URL as string | undefined;
const PREORDER = import.meta.env.VITE_PREORDER_URL as string | undefined;

export function DemandBar() {
  const [clicked, setClicked] = useState(false);
  if (!SIGNUP && !PREORDER) return null;
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center", justifyContent: "space-between", px: 4, py: 2, bgcolor: "grey.100", borderTop: 1, borderColor: "divider" }}>
      {SIGNUP && (
        <a href={SIGNUP} target="_blank" rel="noreferrer" onClick={() => track("signup_click")}>
          Email me when 1952-53 cars are added
        </a>
      )}
      <Button
        onClick={() => {
          track("preorder_click");
          setClicked(true);
          if (PREORDER) window.open(PREORDER, "_blank");
        }}
      >
        {clicked && !PREORDER ? "Not for sale yet" : "$15 printable color diagram"}
      </Button>
    </Box>
  );
}
