import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
import { SphereGeometry } from "three";
import { expect, it } from "vitest";
import { lightModel } from "./light-model";

it("keeps every mesh, its name and its extras, with far fewer triangles and nearly the same size", async () => {
  const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene();
  const add = (name: string, radius: number) => {
    const g = new SphereGeometry(radius, 96, 64);
    const attribute = (n: string) => doc.createAccessor().setType("VEC3").setArray(new Float32Array(g.getAttribute(n).array)).setBuffer(buffer);
    const p = doc.createPrimitive().setIndices(doc.createAccessor().setArray(new Uint32Array(g.index!.array)).setBuffer(buffer))
      .setAttribute("POSITION", attribute("position")).setAttribute("NORMAL", attribute("normal")).setMaterial(doc.createMaterial("steel"));
    scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(p)).setExtras({ out: [0, 1, 0] }));
  };
  add("brake_front_drum", 0.15);
  add("engine_tiny_bolt", 0.002);
  const light = await lightModel(await new NodeIO().writeBinary(doc));

  await MeshoptDecoder.ready;
  const out = await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder }).readBinary(light);
  const nodes = out.getRoot().listNodes();
  expect(nodes.map((n) => n.getName())).toEqual(["brake_front_drum", "engine_tiny_bolt"]);
  expect(nodes[0].getExtras()).toEqual({ out: [0, 1, 0] });
  for (const n of nodes) {
    const triangles = n.getMesh()!.listPrimitives()[0].getIndices()!.getCount() / 3;
    expect(triangles).toBeGreaterThan(3);
    expect(triangles).toBeLessThan(3000); // from 12,096
  }
  const [min, max] = [0, 1].map((i) => { const p = nodes[0].getMesh()!.listPrimitives()[0].getAttribute("POSITION")!; return i ? p.getMaxNormalized([]) : p.getMinNormalized([]); });
  expect((max[1] - min[1]) * nodes[0].getScale()[1]).toBeCloseTo(0.3, 2);
});
