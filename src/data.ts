import meta from "../data/1954-ford/vehicle.json";
import components from "../data/1954-ford/components.json";
import wires from "../data/1954-ford/wires.json";
import circuits from "../data/1954-ford/circuits.json";
import kb from "../data/1954-ford/kb.json";
import { loadVehicle } from "./lib/load";
import type { Circuit, Component, KbEntry, Vehicle, Wire } from "./lib/types";

export const vehicle: Vehicle = loadVehicle(
  meta as Pick<Vehicle, "id" | "name" | "system_voltage" | "ground_polarity">,
  components as Component[],
  wires as Wire[],
  circuits as Circuit[],
  kb as KbEntry[],
);
export const diagramUrl = "/diagrams/1954-ford.svg";
