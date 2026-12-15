import meta from "../data/1954-ford/vehicle.json";
import systems from "../data/1954-ford/systems.json";
import groups from "../data/1954-ford/groups.json";
import kb from "../data/1954-ford/kb.json";
import profileJson from "../data/1954-ford/profile.json";
import assemblies from "../data/1954-ford/assemblies.json";
import { loadVehicle, type Files, type Meta, type VehicleFiles } from "./lib/load";
import type { CarProfile, Connection, Part, Vehicle, Walkthrough } from "./lib/types";

// Every data/1954-ford/parts/<system>.json and connections/<system>.json is picked up automatically.
const parts = import.meta.glob<Part[]>("../data/1954-ford/parts/*.json", { eager: true, import: "default" });
const connections = import.meta.glob<Connection[]>("../data/1954-ford/connections/*.json", { eager: true, import: "default" });

const walkthroughs = import.meta.glob<Walkthrough>("../data/1954-ford/walkthroughs/*.json", { eager: true, import: "default" });

const files = { meta: meta as Meta, systems, groups, parts: parts as Files<Part>, connections: connections as Files<Connection>, kb, walkthroughs, assemblies } as VehicleFiles;
export const vehicle: Vehicle = loadVehicle(files);
export const diagramUrl = "/diagrams/1954-ford.svg";
/** The owner's own car: codes read off it and the parts each one decides. */
export const profile = profileJson as CarProfile;
