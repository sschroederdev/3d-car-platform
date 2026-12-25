import OutlinedInput from "@mui/material/OutlinedInput";
import { Search } from "lucide-react";

export function SearchField({ label, placeholder, value, onChange }: { label: string; placeholder: string; value: string; onChange: (v: string) => void }) {
  return (
    <OutlinedInput
      fullWidth type="search" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}
      startAdornment={<Search size={18} strokeWidth={1.5} color="#737373" aria-hidden style={{ flex: "none" }} />}
      slotProps={{ input: { "aria-label": label } }}
    />
  );
}
