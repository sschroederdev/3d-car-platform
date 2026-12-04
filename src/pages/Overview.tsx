import { vehicle } from "../data";
import { href } from "../lib/router";

export function Overview() {
  return (
    <main className="page">
      <h1>{vehicle.name}</h1>
      <p><a href={href.wiring}>Wiring diagram</a></p>
    </main>
  );
}
