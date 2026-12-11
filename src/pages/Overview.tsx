import { vehicle } from "../data";
import { href } from "../lib/router";

export function Overview() {
  return (
    <main className="page overview">
      <h1>{vehicle.name}</h1>
      <p>Restoration notes for the 1954 Ford car, with sources on every entry.</p>
      <ul>
        <li><a href={href.wiring}>Wiring</a>: tap a wire or part to follow its circuit. Sample layout for now.</li>
        <li><a href={href.parts}>Parts</a>: Ford part numbers grouped by system.</li>
        <li><a href={href.kb}>Knowledge base</a>: common problems, reference notes and a serial number decoder.</li>
        <li><a href={href.viewer3d}>3D</a>: a stand-in car and the front brake, with parts you can tap and explode.</li>
      </ul>
    </main>
  );
}
