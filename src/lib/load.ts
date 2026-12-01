import type { Circuit, Component, KbEntry, Vehicle, Wire } from "./types";

type Meta = Pick<Vehicle, "id" | "name" | "system_voltage" | "ground_polarity">;

export function loadVehicle(meta: Meta, components: Component[], wires: Wire[], circuits: Circuit[], kb: KbEntry[]): Vehicle {
  return { ...meta, components, wires, circuits, kb };
}
