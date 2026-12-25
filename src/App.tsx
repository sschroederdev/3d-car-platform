import { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import Box from "@mui/material/Box";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import Typography from "@mui/material/Typography";
import { BookOpen, Box as Cube, CarFront, Cog, Wrench } from "lucide-react";
import catalog from "virtual:catalog";
import { href, useRoute, type Route } from "./lib/router";
import { Parts } from "./pages/Parts";
import { Viewer3D } from "./pages/Viewer3D";
import { prefetchCar } from "./three/file";
import { Page } from "./ui/Page";

// These need the full data, which is ten times the size of the parts list. It downloads once the first page is up (main.tsx).
const PartDetail = lazy(() => import("./pages/PartDetail").then((m) => ({ default: m.PartDetail })));
const Kb = lazy(() => import("./pages/Kb").then((m) => ({ default: m.Kb })));
const Services = lazy(() => import("./pages/Services").then((m) => ({ default: m.Services })));
const ServiceDetail = lazy(() => import("./pages/ServiceDetail").then((m) => ({ default: m.ServiceDetail })));
const CarProfilePage = lazy(() => import("./pages/CarProfile").then((m) => ({ default: m.CarProfilePage })));
const Wiring = lazy(() => import("./pages/Wiring").then((m) => ({ default: m.Wiring })));

const NAV = [
  { label: "Parts", to: href.parts, pages: ["parts", "part"], Icon: Cog },
  { label: "3D", to: href.viewer3d, pages: ["3d"], Icon: Cube },
  { label: "Services", to: href.services, pages: ["services", "service"], Icon: Wrench },
  { label: "Knowledge", to: href.kb, pages: ["kb"], Icon: BookOpen },
  { label: "My car", to: href.car, pages: ["car"], Icon: CarFront },
] satisfies { label: string; to: string; pages: Route["page"][]; Icon: typeof Cog }[];

const APP_NAME = "1954 Ford Restoration Notes";
const SITE = "https://sschroeder.dev";
const TITLES: Record<Route["page"], string> = {
  wiring: "Wiring", parts: "Parts", part: "Part", "3d": "3D", kb: "Knowledge", services: "Service walkthroughs", service: "Walkthrough", car: "My car", notfound: "Page not found",
};
const NOT_FOUND: Route = { page: "notfound" };

function CurrentPage({ route }: { route: Route }) {
  switch (route.page) {
    case "wiring": return <Wiring />;
    case "parts": return <Parts />;
    case "part": return <PartDetail id={route.id} />;
    case "3d": return <Viewer3D />;
    case "kb": return <Kb />;
    case "services": return <Services />;
    case "service": return <ServiceDetail key={route.id} id={route.id} />;
    case "car": return <CarProfilePage />;
    case "notfound": return <Page title="Page not found" intro={<a href={href.parts}>Browse all parts</a>} />;
  }
}

/** Point at the 3D tab and the car starts downloading before the tap lands. */
const warm = (to: string) => (to === href.viewer3d ? { onPointerEnter: prefetchCar, onFocus: prefetchCar } : undefined);

function Legal() {
  return (
    <Typography variant="caption" color="textSecondary" component="p">
      Not affiliated with or endorsed by Ford Motor Company. Data by Stefan Schroeder, licensed{" "}
      <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.{" "}
      Back to <a href={SITE}>sschroeder.dev</a>.
    </Typography>
  );
}

const Wordmark = () => (
  <Typography component="a" href="#/" sx={{ fontSize: 18, lineHeight: "24px", fontWeight: 500, textDecoration: "none" }}>54 Restoration</Typography>
);

function Sidebar({ page }: { page: Route["page"] }) {
  return (
    <Box className="chrome" sx={{ display: { xs: "none", md: "flex" }, flexDirection: "column", flex: "none", width: 240, height: "100dvh", position: "sticky", top: 0, p: 4, bgcolor: "grey.100", borderRight: 1, borderColor: "divider" }}>
      <Box sx={{ px: 3, pt: 2, pb: 6 }}><Wordmark /></Box>
      <List component="nav" aria-label="Main" disablePadding sx={{ display: "grid", gap: 1 }}>
        {NAV.map(({ label, to, pages, Icon }) => {
          const on = (pages as string[]).includes(page);
          return (
            <ListItemButton key={to} component="a" href={to} selected={on} aria-current={on ? "page" : undefined} {...warm(to)} sx={{ minHeight: 36, px: 3, py: 2, gap: 2.5, fontSize: 15, lineHeight: "20px", fontWeight: 500 }}>
              <Icon size={18} strokeWidth={1.5} aria-hidden />{label}
            </ListItemButton>
          );
        })}
      </List>
      <Box sx={{ mt: "auto", px: 3, pb: 2 }}><Legal /></Box>
    </Box>
  );
}

/** Phones get the tabs at the bottom, in reach of a thumb. */
function PhoneTabs({ page }: { page: Route["page"] }) {
  return (
    <BottomNavigation
      className="chrome" component="nav" aria-label="Main" showLabels value={NAV.findIndex((n) => (n.pages as string[]).includes(page))}
      sx={{ display: { md: "none" }, position: "fixed", insetInline: 0, bottom: 0, zIndex: 10, height: "calc(60px + env(safe-area-inset-bottom))", pb: "env(safe-area-inset-bottom)", borderTop: 1, borderColor: "divider" }}
    >
      {NAV.map(({ label, to, Icon }) => (
        <BottomNavigationAction
          key={to} label={label} href={to} {...warm(to)}
          icon={<Box component="span" className="pill" sx={{ display: "grid", placeItems: "center", width: 48, height: 28, borderRadius: 2 }}><Icon size={18} strokeWidth={1.5} aria-hidden /></Box>}
          sx={{ minWidth: 0, px: 0, textDecoration: "none", color: "text.secondary", "& .MuiBottomNavigationAction-label, & .MuiBottomNavigationAction-label.Mui-selected": { fontSize: 12, lineHeight: "16px" }, "&.Mui-selected": { color: "text.primary", "& .pill": { bgcolor: "secondary.main" } } }}
        />
      ))}
    </BottomNavigation>
  );
}

export function App() {
  const current = useRoute();
  const route = current.page === "wiring" && !catalog.hasWires ? NOT_FOUND : current;
  // A new page starts at its top. Runs before the Knowledge page scrolls to a linked entry.
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [current]); // braces: newer browsers return a promise from scrollTo
  useEffect(() => {
    const page =
      route.page === "part" ? catalog.parts.find((p) => p.id === route.id)?.name ?? TITLES.part
      : route.page === "service" ? catalog.guides[route.id] ?? TITLES.service
      : TITLES[route.page];
    document.title = `${page} | ${APP_NAME}`;
  }, [route]);
  return (
    <Box sx={{ display: "flex", minHeight: "100dvh" }}>
      <Sidebar page={route.page} />
      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", pb: { xs: "calc(60px + env(safe-area-inset-bottom))", md: 0 } }}>
        <Box className="chrome" sx={{ display: { md: "none" }, px: { xs: 4, sm: 8 }, py: 3, borderBottom: 1, borderColor: "divider", bgcolor: "grey.100" }}><Wordmark /></Box>
        <Suspense fallback={<Box component="main" aria-busy sx={{ flex: 1 }} />}>
          <CurrentPage route={route} />
        </Suspense>
        <Box component="footer" className="chrome" sx={{ display: { md: "none" }, px: { xs: 4, sm: 8 }, py: 6, borderTop: 1, borderColor: "divider" }}><Legal /></Box>
      </Box>
      <PhoneTabs page={route.page} />
    </Box>
  );
}
