// Parts that run into each other where no picture of a 1954 Ford at hand shows where they really go. They stay where they are until one does:
// a spot that merely clears would be a guess. gen-standin.ts puts this list in docs/3D-MEASUREMENTS.md, and overlaps.test.ts checks its names.
export const NEEDS_PICTURE: { what: string; picture: string; /** As named in contacts.json. */ pairs: string[] }[] = [
  {
    what: "The road draft tube passes through the inner end of the left lower arm", pairs: ["standin_lower_arm | standin_road_draft_tube", "standin_road_draft_tube | susp_lower_arm_inner_bushing"],
    picture: "From below, the left lower arm where it bolts to the frame, with the road draft tube and the side of the oil pan in view. It settles how far back the engine sits.",
  },
  {
    what: "The hose and the bolts behind each front wheel cylinder run into the upper end of the spindle", pairs: ["brake_front_wheel_cylinder_hardware | standin_spindle", "brake_front_hose | standin_spindle", "brake_front_hose_bolt | standin_spindle", "brake_front_hose_gasket | standin_spindle"],
    picture: "From behind a front wheel, turned to full lock: the back of the brake, the hose where it bolts on, and the spindle between the upper and lower arm.",
  },
  {
    what: "The nose of the starter sinks into the block, the bell housing and the flywheel", pairs: ["engine_block_239 | starter", "standin_bell_housing | starter", "standin_flywheel | starter", "engine_block_239 | starter_drive"],
    picture: "The starter from below where it meets the engine, best with the starter off so the opening shows.",
  },
  {
    what: "The steering column touches the arm of a pedal", pairs: ["standin_cabin_pedals | standin_steering_column"],
    picture: "Under the dash from the driver's door, with the pedal arms and the column where they reach the firewall.",
  },
  {
    what: "The painted base of the front seat reaches up into the cushion, and the carpet over the hump into its underside", pairs: ["standin_cabin_front_seat__vinyl | standin_cabin_seat_frame", "standin_cabin_carpet | standin_cabin_front_seat__vinyl"],
    picture: "The front seat from the side with the door open, from the floor to the top of the cushion.",
  },
  {
    what: "The sides of the rear seat go into the trim beside it", pairs: ["standin_cabin_quarter_trim | standin_cabin_rear_seat", "standin_cabin_quarter_trim | standin_cabin_rear_seat__vinyl", "standin_cabin_rear_post_trim | standin_cabin_rear_seat"],
    picture: "One end of the rear seat, where the cushion and back meet the side trim and the arm rest.",
  },
  {
    what: "The back of the speedometer housing and its lamp shield cut through the dash panel", pairs: ["speedometer_upper_housing | standin_cabin_instrument_panel", "speedometer_light_shield | standin_cabin_instrument_panel", "speedometer_front_housing | standin_cabin_instrument_panel"],
    picture: "Behind the dash, looking up at the back of the speedometer. Photos from the seat show only its face.",
  },
  {
    what: "The mounting face of the fuel pump touches a bolt of the front cover", pairs: ["engine_front_cover_bolt_239 | fuel_pump_v8_body"],
    picture: "The fuel pump from the left front, low down, with the edge of the front cover and its bolts in view.",
  },
];
