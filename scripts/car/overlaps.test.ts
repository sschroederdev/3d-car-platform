import { BoxGeometry, CylinderGeometry, PlaneGeometry } from "three";
import { expect, it } from "vitest";
import { body } from "./body";
import { trim } from "./body-trim";
import { cabin } from "./cabin";
import contacts from "./contacts.json";
import { drivetrainAndBrakes } from "./drivetrain-brakes";
import { electrical } from "./electrical";
import { engine } from "./engine";
import { fuelAndCooling } from "./fuel-cooling";
import { entries } from "./kit";
import { NEEDS_PICTURE } from "./needs-picture";
import { describe, overlaps, unlisted } from "./overlaps";
import { suspensionAndSteering } from "./suspension-steering";
import { wheels } from "./wheels";

const box = (name: string, x: number, size = 2) => ({ name, geometry: new BoxGeometry(size, size, size).translate(x, 0, 0) });

it("measures how deep one part sits in another, and ignores parts that only touch", () => {
  expect(overlaps([box("a", 0), box("b", 2)])).toEqual([]);
  const [hit, ...rest] = overlaps([box("a", 0), box("b", 1.5)]);
  expect(rest).toEqual([]);
  expect(hit.depth).toBeCloseTo(0.5, 1);
  expect(overlaps([box("outer", 0, 6), box("inner", 0)])[0].depth).toBeCloseTo(2, 1); // swallowed whole: its faces are 2 in under the outer ones
});

it("finds a rod pushed through one layer of cloth", () => {
  const cloth = { name: "standin_cabin_headliner", geometry: new PlaneGeometry(10, 10) };
  const rod = (z: number) => ({ name: "rod", geometry: new CylinderGeometry(0.2, 0.2, 4).rotateX(Math.PI / 2).translate(0, 0, z) });
  expect(overlaps([cloth, rod(1)])[0].depth).toBeCloseTo(1, 1);
  expect(overlaps([cloth, rod(2.5)])).toEqual([]);
});

it("has no part running through another, apart from the contact listed in contacts.json", { timeout: 300_000 }, () => {
  engine(); fuelAndCooling(); drivetrainAndBrakes(); suspensionAndSteering(); wheels(); electrical(); body(); trim(); cabin();
  const found = overlaps(entries);
  expect(unlisted(found, contacts).map(describe), "Move the part to where a picture of the car shows it. If the parts really touch there, run: npm run overlaps -- --accept").toEqual([]);
  // A fixed overlap comes off the list of pictures to take.
  const names = new Set(entries.map((e) => e.name));
  for (const { pairs } of NEEDS_PICTURE) for (const p of pairs) { expect(Object.keys(contacts)).toContain(p); for (const n of p.split(" | ")) expect(names).toContain(n); }
});
