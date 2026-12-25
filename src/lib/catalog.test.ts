import { expect, it } from "vitest";
import catalog from "virtual:catalog";
import { vehicle } from "../data";
import { catalogOf } from "./catalog";

it("the catalog the build makes matches the data", () => {
  expect(catalog).toEqual(JSON.parse(JSON.stringify(catalogOf(vehicle))));
  expect(catalog.parts).toHaveLength(vehicle.parts.length);
});
