import { vehicle } from "../data";

export function PartDetail({ id }: { id: string }) {
  const part = vehicle.parts.find((p) => p.id === id);
  return (
    <main className="page">
      <h1>{part?.name ?? `Unknown part: ${id}`}</h1>
      {part && <p>System: {part.system_id}. Source: {part.source_ref}</p>}
    </main>
  );
}
