// Parts that run into each other where no picture of a 1954 Ford at hand shows where they really go. They stay where they are until one does:
// a spot that merely clears would be a guess. gen-standin.ts puts this list in docs/3D-MEASUREMENTS.md, and overlaps.test.ts checks its names.
export const NEEDS_PICTURE: { what: string; picture: string; /** As named in contacts.json. */ pairs: string[] }[] = [
  {
    what: "The oil filter runs into the steering box", pairs: ["engine_oil_filter_239 | steering_gear_housing", "engine_oil_filter_239 | steering_sector_shaft"],
    picture: "From below, between the engine and the left frame rail: the steering box and the oil filter in one photo. The photos from below that placed the engine show the pivot of the idler arm on the other rail about 2 in farther back than the model has it, and its arm about 7 in long, so the box and the arms of the steering linkage are probably off.",
  },
  {
    what: "A brake line touches the left exhaust manifold, the steering box and the rear axle", pairs: ["brake_line_kit | standin_exhaust_manifold", "brake_line_kit | steering_gear_housing", "brake_line_kit | standin_rear_axle"],
    picture: "The brake lines from the master cylinder down past the left side of the engine, and from below along the frame and the rear axle.",
  },
  {
    what: "The nose of the starter sinks into the block and the converter housing", pairs: ["engine_block_239 | starter", "starter | trans_converter_housing", "engine_block_239 | starter_drive"],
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
