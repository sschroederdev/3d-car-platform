import { memo, useDeferredValue, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import ListItemButton from "@mui/material/ListItemButton";
import Typography from "@mui/material/Typography";
import { styled } from "@mui/material/styles";
import { Box as Cube } from "lucide-react";
import catalog from "virtual:catalog";
import { href } from "../lib/router";
import { Badge } from "../components/parts/Badge";
import { groupParts, matches } from "../components/parts/basicGroups";
import type { CatalogPart } from "../lib/catalog";
import { FordNumbers } from "../ui/FordNumber";
import { Page } from "../ui/Page";
import { SearchField } from "../ui/SearchField";

const Rows = styled("div")(({ theme }) => ({
  "& section": { contentVisibility: "auto", containIntrinsicSize: "auto 400px" }, // off-screen groups cost nothing until they scroll in
  "& h3": { margin: 0, padding: theme.spacing(5, 0, 2), fontSize: 14, lineHeight: "20px", fontWeight: 400, color: theme.palette.text.secondary },
  "& ul": { listStyle: "none", margin: 0, padding: 0, borderTop: `1px solid ${theme.palette.divider}` },
  "& li": { position: "relative", borderBottom: `1px solid ${theme.palette.divider}`, transition: "background-color 150ms" },
  "& li:hover": { backgroundColor: theme.palette.action.hover },
  "& li > a.row": { display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 0.8fr) 88px 40px", gap: theme.spacing(0, 4), alignItems: "center", minHeight: 44, padding: theme.spacing(2, 0), textDecoration: "none", fontSize: 15, lineHeight: "20px" },
  "& .num": { overflowWrap: "anywhere" },
  "& a.in3d": { position: "absolute", right: 0, top: 2, width: 40, height: 40, display: "grid", placeItems: "center", borderRadius: 8, color: theme.palette.text.secondary },
  "& a.in3d:hover": { color: theme.palette.text.primary, backgroundColor: theme.palette.grey[200] },
  [theme.breakpoints.down("sm")]: {
    "& li > a.row": { gridTemplateColumns: "minmax(0, 1fr)", gap: theme.spacing(1), paddingRight: 48 },
  },
}));

const Group = memo(function Group({ label, parts }: { label: string; parts: CatalogPart[] }) {
  return (
    <section>
      <h3>{label}</h3>
      <ul>
        {parts.map((p) => (
          <li key={p.id}>
            <a className="row" href={href.part(p.id)}>
              <span>{p.name}</span>
              <span className="num"><FordNumbers list={p.ford_numbers} /></span>
              {p.confidence !== "unverified" && <Badge c={p.confidence} />}
            </a>
            {p.geometry_node && <a className="in3d" href={href.viewer3dPart(p.geometry_node)} aria-label={`${p.name} in 3D`}><Cube size={16} strokeWidth={1.5} aria-hidden /></a>}
          </li>
        ))}
      </ul>
    </section>
  );
});

const systemInHash = () => new URLSearchParams(location.hash.split("?")[1]).get("system") ?? "";

export function Parts() {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(systemInHash);
  const system = catalog.systems.some((s) => s.id === picked) ? picked : "";
  // Typing stays quick: the list catches up a moment later when it has to.
  const settled = useDeferredValue(query), filtering = settled.trim() !== "";
  const found = useMemo(() => catalog.parts.filter((p) => matches(p, settled)), [settled]);
  const list = useMemo(() => catalog.systems.filter((s) => !system || s.id === system)
    .map((s) => ({ ...s, groups: groupParts(found.filter((p) => p.system_id === s.id)) })).filter((s) => s.groups.length), [found, system]);
  const pick = (id: string) => {
    setPicked(id);
    history.replaceState(null, "", id ? href.partsIn(id) : href.parts); // fires no hashchange, so the search stays
  };

  return (
    <Page
      wide title="Parts"
      intro="Parts marked factory are in Ford's 1954 shop manual supplement or on its specification sheet. The rest come mostly from vendor listings and forum posts, so check them before you order."
    >
      <Box sx={{ mt: 6, display: "grid", gridTemplate: { xs: '"search" "system" "list" / minmax(0, 1fr)', md: '"system search" auto "system list" 1fr / 184px minmax(0, 1fr)' }, columnGap: 8, alignItems: "start" }}>
        <Box
          role="group" aria-label="System"
          sx={{ gridArea: "system", minWidth: 0, position: { md: "sticky" }, top: 24, display: "flex", flexDirection: { md: "column" }, gap: 1, overflowX: { xs: "auto", md: "visible" }, mx: { xs: -4, sm: -8, md: 0 }, px: { xs: 4, sm: 8, md: 0 }, py: { xs: 3, md: 0 }, scrollbarWidth: "none" }}
        >
          {[{ id: "", name: "All systems" }, ...catalog.systems].map((s) => {
            const n = s.id ? found.filter((p) => p.system_id === s.id).length : found.length;
            return (
              <ListItemButton
                key={s.id} component="button" type="button" nativeButton selected={s.id === system} aria-pressed={s.id === system} disabled={!n && s.id !== system} onClick={() => pick(s.id)}
                sx={{ flex: "none", border: 0, bgcolor: { xs: "grey.200", md: "transparent" }, font: "inherit", fontSize: 15, lineHeight: "20px", justifyContent: "space-between", gap: 3, minHeight: { xs: 44, md: 36 }, px: 3, py: 2, whiteSpace: "nowrap" }}
              >
                {s.name}<Box component="span" sx={{ color: s.id === system ? "text.primary" : "text.secondary", fontSize: 14, fontVariantNumeric: "tabular-nums" }}>{n}</Box>
              </ListItemButton>
            );
          })}
        </Box>
        <Box sx={{ gridArea: "search", minWidth: 0 }}><SearchField label="Search parts" placeholder="Name or Ford number" value={query} onChange={setQuery} /></Box>
        <Box sx={{ gridArea: "list", minWidth: 0 }}>
          <Rows>
            {list.map((s) => (
              <Box key={s.id} sx={{ mt: { xs: 3, md: 8 } }}>
                <Typography variant="h2">{s.name}</Typography>
                {s.groups.map((g) => <Group key={g.key} label={g.label} parts={g.parts} />)}
              </Box>
            ))}
          </Rows>
          {filtering && !list.length && <Typography color="textSecondary" sx={{ mt: 6 }}>No parts match "{settled.trim()}".</Typography>}
        </Box>
      </Box>
    </Page>
  );
}
