import { useEffect, useLayoutEffect } from "react";
import { href, useRoute, type Route } from "./lib/router";
import { Wiring } from "./pages/Wiring";
import { Parts } from "./pages/Parts";
import { PartDetail } from "./pages/PartDetail";
import { Viewer3D } from "./pages/Viewer3D";
import { Editor } from "./pages/Editor";
import { Kb } from "./pages/Kb";
import { Services } from "./pages/Services";
import { ServiceDetail } from "./pages/ServiceDetail";
import { CarProfilePage } from "./pages/CarProfile";
import { vehicle } from "./data";

const NAV: [string, string, Route["page"][]][] = [
  ["Parts", href.parts, ["parts", "part"]],
  ["3D", href.viewer3d, ["3d"]],
  ["Editor", href.editor, ["edit"]],
  ["Services", href.services, ["services", "service"]],
  ["Knowledge", href.kb, ["kb"]],
  ["My car", href.car, ["car"]],
];

const APP_NAME = "1954 Ford Restoration Notes";
const SITE = "https://sschroeder.dev";
const TITLES: Record<Route["page"], string> = {
  wiring: "Wiring", parts: "Parts", part: "Part", "3d": "3D", edit: "Editor", kb: "Knowledge", services: "Service walkthroughs", service: "Walkthrough", car: "My car", notfound: "Page not found",
};

// The wiring page stays hidden until real wires are entered.
const HAS_WIRES = vehicle.connections.some((c) => c.kind === "wire");
const NOT_FOUND: Route = { page: "notfound" };

function Page({ route }: { route: Route }) {
  switch (route.page) {
    case "wiring": return <Wiring />;
    case "parts": return <Parts />;
    case "part": return <PartDetail id={route.id} />;
    case "3d": return <Viewer3D />;
    case "edit": return <Editor />;
    case "kb": return <Kb />;
    case "services": return <Services />;
    case "service": return <ServiceDetail key={route.id} id={route.id} />;
    case "car": return <CarProfilePage />;
    case "notfound": return <main className="page"><h1>Page not found</h1><p><a href={href.parts}>Browse all parts</a></p></main>;
  }
}

export function App() {
  const current = useRoute();
  const route = current.page === "wiring" && !HAS_WIRES ? NOT_FOUND : current;
  // A new page starts at its top. Runs before the Knowledge page scrolls to a linked entry.
  useLayoutEffect(() => {
    window.scrollTo(0, 0); // phones scroll the window, wider screens scroll <main>
    document.querySelector("main")?.scrollTo(0, 0);
  }, [current]);
  useEffect(() => {
    const page =
      route.page === "part" ? vehicle.parts.find((p) => p.id === route.id)?.name ?? TITLES.part
      : route.page === "service" ? vehicle.walkthroughs.find((w) => w.id === route.id)?.title ?? TITLES.service
      : TITLES[route.page];
    document.title = `${page} | ${APP_NAME}`;
  }, [route]);
  return (
    <div className="app">
      <nav className="topnav">
        <a href="#/">54 Restoration</a>
        {NAV.map(([label, to, pages]) => (
          <a key={to} href={to} aria-current={pages.includes(route.page) ? "page" : undefined}>{label}</a>
        ))}
        <a className="home-site" href={SITE}>sschroeder.dev</a>
      </nav>
      <Page route={route} />
      <footer>
        Not affiliated with or endorsed by Ford Motor Company. Data by Stefan Schroeder, licensed{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.{" "}
        Back to <a href={SITE}>sschroeder.dev</a>.
      </footer>
    </div>
  );
}
