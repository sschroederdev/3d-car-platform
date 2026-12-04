import { vehicle } from "../data";
import { href } from "../lib/router";

export function Parts() {
  return (
    <main className="page">
      <h1>Parts</h1>
      <ul>
        {vehicle.parts.map((p) => <li key={p.id}><a href={href.part(p.id)}>{p.name}</a></li>)}
      </ul>
    </main>
  );
}
