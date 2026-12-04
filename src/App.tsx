import { useEffect } from "react";
import { href, useRoute, type Route } from "./lib/router";
import { Overview } from "./pages/Overview";
import { Wiring } from "./pages/Wiring";
import { Parts } from "./pages/Parts";
import { PartDetail } from "./pages/PartDetail";
import { Viewer3D } from "./pages/Viewer3D";
import { Kb } from "./pages/Kb";
import { vehicle } from "./data";

const NAV: [string, string, Route["page"][]][] = [
  ["54 Restoration", href.overview, ["overview"]],
  ["Wiring", href.wiring, ["wiring"]],
  ["Parts", href.parts, ["parts", "part"]],
  ["3D", href.viewer3d, ["3d"]],
  ["Knowledge", href.kb, ["kb"]],
];

const APP_NAME = "1954 Ford Restoration Notes";
const TITLES: Record<Route["page"], string> = {
  overview: APP_NAME, wiring: "Wiring", parts: "Parts", part: "Part", "3d": "3D", kb: "Knowledge base", notfound: "Page not found",
};

function Page({ route }: { route: Route }) {
  switch (route.page) {
    case "overview": return <Overview />;
    case "wiring": return <Wiring />;
    case "parts": return <Parts />;
    case "part": return <PartDetail id={route.id} />;
    case "3d": return <Viewer3D />;
    case "kb": return <Kb />;
    case "notfound": return <main className="page"><h1>Page not found</h1><p><a href={href.overview}>Home</a></p></main>;
  }
}

export function App() {
  const route = useRoute();
  useEffect(() => {
    const page = route.page === "part" ? vehicle.parts.find((p) => p.id === route.id)?.name ?? TITLES.part : TITLES[route.page];
    document.title = route.page === "overview" ? APP_NAME : `${page} | ${APP_NAME}`;
  }, [route]);
  return (
    <div className="app">
      <nav className="topnav">
        {NAV.map(([label, to, pages]) => (
          <a key={to} href={to} aria-current={pages.includes(route.page) ? "page" : undefined}>{label}</a>
        ))}
      </nav>
      <Page route={route} />
      <footer>
        Not affiliated with or endorsed by Ford Motor Company. Data by Stefan Schroeder, licensed{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
      </footer>
    </div>
  );
}
