import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { Badge } from "../components/parts/Badge";
import { Source } from "../components/Source";
import type { ServiceSpec } from "../lib/types";
import { Src } from "./styles";

/** Measured values, each with how sure it is and where it was read. */
export function SpecTable({ specs }: { specs: ServiceSpec[] }) {
  return (
    <Table sx={{ borderTop: 1, borderColor: "divider" }}>
      <TableBody>
        {specs.map((s) => (
          <TableRow key={`${s.label} ${s.value}`}>
            <TableCell component="th" scope="row" sx={{ width: "38%", color: "text.secondary" }}>{s.label}</TableCell>
            <TableCell sx={{ pr: 0 }}>
              <Typography sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{s.value}</Typography>
              {s.notes && <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>{s.notes}</Typography>}
              <Src as="div"><Badge c={s.confidence} /> &nbsp;<Source text={s.source_ref} /></Src>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
