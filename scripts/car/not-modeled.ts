// Parts read from the manuals before anyone has measured them get a reason instead of a shape,
// so the 3D coverage check still names every part. A part listed by hand in scripts/car/ keeps its own reason.
import type { Part } from "../../src/lib/types";
import { notModeled } from "./kit";

/** Optional equipment this car does not have, by part id prefix. */
const notFitted: [string, string][] = [
  // Stefan confirmed manual brakes (2026-12-17). The booster is on shop manual supplement p. 101.
  ["brake_booster", "Only with power brakes. This car has manual brakes."],
  // Stefan confirmed no power steering, windows, seat or any other power option (2026-12-25).
  ["steering_ps_", "Only with power steering. This car has manual steering."],
  ["steering_idler_arm_power", "Only with power steering. This car has manual steering."],
  ["body_pw_", "Only with power windows. This car has hand cranked windows."],
  ["body_ps_", "Only with a power seat. This car has a manual seat."],
  ["frame_x_crossmember_sunliner", "Only on the Sunliner. This car is a Victoria."],
];

/** Pieces that the model draws inside another part's shape, by part id prefix. */
const drawnInside: [string, string][] = [
  ["frame_", "Drawn as part of the frame, not as a shape of its own."],
];

/** Parts no picture we have shows, by part id prefix, with the picture that would settle them. Stefan's rule (2026-12-25): shapes and places come from pictures of the car or its manuals. */
const noPicture: [string, string][] = [
  ["susp_lower_arm_leg_bolt", "Figure 6 (shop manual supplement, p. 67) shows it, too small in the scan to tell which side of the crossmember each piece goes. Needs a close photo of figure 6, or of the inner ends of the lower arm."],
  ["susp_lower_arm_bolt_spacer", "Figure 6 (shop manual supplement, p. 67) shows it, too small in the scan to place. Needs a close photo of figure 6, or of the inner ends of the lower arm."],
  ["susp_lower_arm_front_crossmember_nut", "Needs a close photo of figure 6 (shop manual supplement, p. 67), or of the front inner end of the lower arm."],
  ["susp_lower_arm_no2_crossmember_nut", "Needs a close photo of figure 6 (shop manual supplement, p. 67), or of the rear inner end of the lower arm."],
  ["susp_lower_arm_front_shim", "Only described in the text (shop manual supplement, p. 69). Needs a photo of the front inner end of the lower arm."],
  ["susp_shock_plate_bolt", "Only listed in a torque table. Needs a photo of the lower end of the front shock from below."],
  ["susp_coil_spring_retaining_ring", "Only described in the text (shop manual supplement, p. 69). Needs a photo of the top of the front spring, or of the ring when the spring is out."],
  ["susp_fender_apron_shield", "Only described in the text (shop manual supplement, p. 69). Needs a photo of the inner fender above the upper arm, from the wheel side."],
  ["susp_stabilizer_bracket", "Figure 14 (shop manual supplement, p. 71) shows only its edge. The strap drawn with the rubber stands in for it. Needs a photo of the bar where it bolts to the frame, from below."],
  ["susp_stabilizer_reinforcing_plate", "Only described in the text (shop manual supplement, p. 71). Needs a photo of the bar where it bolts to the frame, from below."],
  ["susp_stabilizer_frame_bolt", "Only described in the text (shop manual supplement, p. 71). Needs a photo of the bar where it bolts to the frame, from below."],
  ["susp_rear_spring_center_bolt", "Only described in the text (shop manual supplement, p. 73). Needs a photo of the spring plate from below, or of a spring off the car."],
  ["susp_rear_spring_leaf_insert", "Only described in the text (shop manual supplement, p. 73). Needs a photo of the ends of the rear spring leaves."],
  ["body_grille_bar_to_deflector_bracket", "Named on p. 115 of the shop manual supplement, shown in figure 1 on p. 116, which is not in the scan. Needs a photo of p. 116, or of the back of the grille bar where it meets the panel beside the radiator."],
  ["body_grille_bar_bracket_bolt", "Named on p. 115 of the shop manual supplement, shown in figure 1 on p. 116, which is not in the scan. Needs a photo of p. 116, or of the back of the grille bar where it meets the panel beside the radiator."],
  ["body_grille_extension_screw", "Named on p. 115 of the shop manual supplement, shown in figure 1 on p. 116, which is not in the scan. Needs a photo of p. 116, or of the front of the wheel housing from the wheel side, behind the end of the grille."],
  ["body_grille_bar_support_bracket", "Named on p. 115 of the shop manual supplement, shown in figure 1 on p. 116, which is not in the scan. Needs a photo of p. 116, or of the back of the grille ring from below."],
  ["body_grille_center_bracket", "Named on p. 115 of the shop manual supplement, shown in figure 1 on p. 116, which is not in the scan. Needs a photo of p. 116, or of the back of the grille ring from below."],
  ["body_grille_support_bracket_bolt", "Named on p. 115 of the shop manual supplement, shown in figure 1 on p. 116, which is not in the scan. Needs a photo of p. 116, or of the back of the grille ring from below."],
  ["body_deck_lid_bumper_lock_nut", "Named on p. 115 of the shop manual supplement, shown in figure 2 on p. 116, which is not in the scan. In photos the rubber head hides it. Needs a photo of p. 116, or of a trunk lid bumper from below."],
  ["wheel_nut", "No picture shows a bare wheel. Needs a photo of a wheel with its cover off."],
  ["carb_v8_spacer", "Only described in the text (shop manual supplement, p. 49). Needs a photo of the carburetor base from the side, close enough to show what sits between it and the manifold, or of the spacer when the carburetor is off."],
  ["fuel_pump_combination_v8", "Standard equipment with Overdrive or Fordomatic (shop manual supplement, p. 52). This car has Fordomatic, so it should have this pump. The model still shows the single pump. Needs a photo of the fuel pump from the left front to confirm it."],
  ["fuel_booster_v8_", "Part of the combination pump, standard equipment with Overdrive or Fordomatic (shop manual supplement, pp. 52 and 53). This car has Fordomatic. The model still shows the single pump."],
  ["axle_", "No picture we have shows the inside of the rear axle. Needs the rear axle chapter of the 1952 Ford shop manual, which the 1954 supplement refers back to, or photos with the axle cover off."],
];

export function explainUnmodeled(parts: Pick<Part, "id" | "type" | "geometry_node">[]): void {
  for (const p of parts) {
    if (p.geometry_node || notModeled[p.id]) continue;
    const option = notFitted.find(([prefix]) => p.id.startsWith(prefix));
    if (option) { notModeled[p.id] = option[1]; continue; }
    const inside = drawnInside.find(([prefix]) => p.id.startsWith(prefix));
    if (inside) { notModeled[p.id] = inside[1]; continue; }
    const wanted = noPicture.find(([prefix]) => p.id.startsWith(prefix));
    if (wanted) { notModeled[p.id] = wanted[1]; continue; }
    notModeled[p.id] = p.type === "fastener"
      ? "A fastener. It gets a shape once its size is read from the parts book or measured."
      : "Listed from the shop manual or the parts tables, with no published size yet.";
  }
}
