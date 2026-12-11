import { vehicle } from "../data";
import { href } from "../lib/router";

const SECTIONS: [string, string, string][] = [
  ["Wiring", href.wiring, "Tap a wire or part to follow its circuit. Sample layout for now."],
  ["Parts", href.parts, "Ford part numbers grouped by system."],
  ["Knowledge base", href.kb, "Common problems, reference notes and a serial number decoder."],
  ["3D", href.viewer3d, "A stand-in car and the front brake, with parts you can tap and explode."],
];

export function Overview() {
  return (
    <main className="page overview">
      <h1>{vehicle.name}</h1>
      <p className="lede">Restoration notes for the 1954 Ford car, with sources on every entry.</p>
      <ul className="contents">
        {SECTIONS.map(([title, to, desc]) => (
          <li key={to}>
            <a href={to}><span className="t">{title}</span><span className="d">{desc}</span></a>
          </li>
        ))}
      </ul>
    </main>
  );
}
