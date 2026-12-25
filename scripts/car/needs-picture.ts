// Parts that run into each other where no picture of a 1954 Ford at hand shows where they really go. They stay where they are until one does:
// a spot that merely clears would be a guess. gen-standin.ts puts this list in docs/3D-MEASUREMENTS.md, and overlaps.test.ts checks its names.
export const NEEDS_PICTURE: { what: string; picture: string; /** As named in contacts.json. */ pairs: string[] }[] = [
  {
    what: "The oil filter runs into the steering box", pairs: ["engine_oil_filter_239 | steering_gear_housing", "engine_oil_filter_239 | steering_sector_shaft", "engine_oil_filter_239 | steering_housing_cover_bolt"],
    picture: "From below, between the engine and the left frame rail: the steering box and the oil filter in one photo. The photos from below now place the idler arm and the steering arm's ball, and the box against the rail with its shaft over that arm, which moved it 1.3 in back. The filter still reaches into it, so either the filter or the size of the box (not printed anywhere) is off.",
  },
  {
    what: "The exhaust pipe from the right manifold runs into the idler arm's bracket", pairs: ["engine_exhaust_crossover_v8 | steering_idler_arm_kit"],
    picture: "From below on the right, behind the front crossmember: the exhaust pipe coming down from the right manifold and the idler arm bracket on the rail. The bracket sits where photos from below a 1954 Victoria put it; the pipe's bend is drawn from the engine figure alone.",
  },
  {
    what: "The hose and the bolts behind each front wheel cylinder run into the upper end of the spindle", pairs: ["brake_front_wheel_cylinder_hardware | standin_spindle", "brake_front_hose | standin_spindle", "brake_front_hose_bolt | standin_spindle", "brake_front_hose_gasket | standin_spindle"],
    picture: "From behind a front wheel, turned to full lock: the back of the brake, the hose where it bolts on, and the spindle between the upper and lower arm.",
  },
  {
    what: "The nose of the starter sinks into the block and the converter housing", pairs: ["engine_block_239 | starter", "starter | trans_converter_housing", "engine_block_239 | starter_drive"],
    picture: "The starter from below where it meets the engine, best with the starter off so the opening shows.",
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
