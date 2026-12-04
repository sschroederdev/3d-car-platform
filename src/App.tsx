import { href, useRoute, type Route } from "./lib/router";
import { Overview } from "./pages/Overview";
import { Wiring } from "./pages/Wiring";
import { Parts } from "./pages/Parts";
import { PartDetail } from "./pages/PartDetail";
import { Viewer3D } from "./pages/Viewer3D";
import { Kb } from "./pages/Kb";

const NAV: [string, string, Route["page"][]][] = [
  ["Home", href.overview, ["overview"]],
  ["Wiring", href.wiring, ["wiring"]],
  ["Parts", href.parts, ["parts", "part"]],
  ["3D", href.viewer3d, ["3d"]],
  ["Knowledge", href.kb, ["kb"]],
];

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
  return (
    <div className="app">
      <nav className="topnav">
        {NAV.map(([label, to, pages]) => (
          <a key={to} href={to} aria-current={pages.includes(route.page) ? "page" : undefined}>{label}</a>
        ))}
      </nav>
      <Page route={route} />
      <footer>Not affiliated with or endorsed by Ford Motor Company. Data licensed CC BY 4.0.</footer>
    </div>
  );
}
