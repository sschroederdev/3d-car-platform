import { describe, expect, it } from "vitest";
import { href, parseHash } from "./router";

describe("parseHash", () => {
  it.each([
    ["", { page: "parts" }],
    ["#", { page: "parts" }],
    ["#/", { page: "parts" }],
    ["#/wiring", { page: "wiring" }],
    ["#/parts/", { page: "parts" }],
    ["#/3d", { page: "3d" }],
    ["#/edit", { page: "edit" }],
    ["#/kb?q=brakes", { page: "kb" }],
    ["#/kb?entry=kb-brakes", { page: "kb" }],
    ["#/part/tail_l", { page: "part", id: "tail_l" }],
    ["#/part", { page: "notfound" }],
    ["#/services", { page: "services" }],
    ["#/car", { page: "car" }],
    ["#/car?field=serial", { page: "car" }],
    ["#/car/x", { page: "notfound" }],
    ["#/service/svc-oil", { page: "service", id: "svc-oil" }],
    ["#/service", { page: "notfound" }],
    ["#/service/a/b", { page: "notfound" }],
    ["#/part/a/b", { page: "notfound" }],
    ["#/wiring/x", { page: "notfound" }],
    ["#/nope", { page: "notfound" }],
  ])("%s", (hash, route) => expect(parseHash(hash)).toEqual(route));

  it("round-trips part ids through href", () => {
    expect(parseHash(href.part("a b/c"))).toEqual({ page: "part", id: "a b/c" });
  });

  it("round-trips walkthrough ids through href", () => {
    expect(parseHash(href.service("svc a/b"))).toEqual({ page: "service", id: "svc a/b" });
  });
});
