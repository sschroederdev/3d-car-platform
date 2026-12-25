# Fordomatic: the picture behind each part (2026-12-25)

Stefan confirmed on 2026-12-25 that his car has the automatic transmission. The guessed 3-speed, its clutch and its clutch pedal are gone from the model. The parts here were drawn only from pictures of a 1954 Ford:

- **7098-54**: Ford's 1954 shop manual supplement, pp. 59 to 63 (scan PDF pp. 12 to 14), p. 66 (frame) and p. 105 (starter).
- **DSCI numbers**: photos of a 1954 Crestline Victoria with Fordomatic at Sakowski Motors, at `https://sakowskimotors.com/wp-content/uploads/2020/09/DSCI<number>.jpg`. The dealer's photos: link only, never copied here.

That car is not stock everywhere. It has power brakes, power steering, dual exhaust and air conditioning, none of which Stefan's car has.

## What each part follows

| Part | Picture | Not settled by it |
|---|---|---|
| Flywheel, drive plates, bolts | 7098-54 p. 59 figs. 1 and 2 | Outside diameter. Radii are scaled from the crank bolt circle, itself an estimate, and agree with the housing bolts on the block |
| Converter housing, underside | DSCI3773, 3825, 3826 | The sides and the top, drawn plain and round |
| Lower cover and its two bolts | DSCI3805, 3826 | Bolts above the two that show |
| Air duct at the left, scoop at the right | DSCI3773, 3826 | The parts list has a duct for the six only |
| Case | DSCI3773, 3826 for the part above the pan | Sides and top |
| Oil pan and its bolts | DSCI3773, 3825, 3826 | Number of bolts |
| Filler tube and bracket | DSCI3773, 3826; 7098-54 p. 105 fig. 2 | Where the tube ends. It is drawn up to the bracket |
| Extension with seal | 7098-54 p. 63 fig. 8 | Its diameter |
| Rear support and crossmember | DSCI3773, 3825, 3826; 7098-54 p. 66 | Height of the rubber |
| Throttle linkage | 7098-54 p. 60 fig. 3, p. 61 fig. 5 | Lengths, and how the cross shaft is held at the firewall |
| Shift linkage, selector arm, the switch below it | 7098-54 p. 60 figs. 3 and 4; DSCI3994 for the tube | Lengths, and where the two levers sit on the case. The figure does not name the switch, which is probably the neutral start switch |
| Shift lever and P R N Dr Lo indicator | DSCI3898, 3899, 3994, 4003, 4004 | Size to about 1/4 in, scaled by the wheel hub |
| Brake pedal and gas pedal | DSCI3903, 3904, 4006 | Whether a car with manual brakes had the same pad. The bright strip that names the power brakes is left off |

Parts without a picture are left out. The reason for each, and the photo it needs, is in `scripts/car/not-modeled.ts` and shows on the part's page.

## Where the engine sits

Six photos from below (DSCI3768, 3773, 3805, 3806, 3825, 3826) were matched to the frame with one lens and six camera positions. The known points were the braces, crossmembers and rails as dimensioned on p. 66. Points seen in two or more photos then give their place in the car. They repeat within about 0.3 in. The check points at the front suspension read 1 to 1.5 in too far forward, so the engine numbers below are corrected for that.

| Point | Photos (x forward from mid wheelbase, y above the road, z to the right) | Before | Now |
|---|---|---|---|
| Middle of the crankshaft | (52.5 ± 1, 18.2 ± 0.5, 0) | (47, 19.5, 0) | (52.5, 18.2, 0) |
| Tip of the road draft tube | (60.8, 8.6, -6.2) | (53.5, 9.5, -6.3) | (59.7, 8.6, -6.3) |
| Pan of the transmission, rear corners | (26.4, 8.9, ±5.6) | none | same |
| Pan, front corners | (34.0, 8.3, ±5.35) | none | same |
| Crossmember behind the pan, two lips | x 19.9 and 22.8, y 8.7 to 8.8 | round tube at x 22.2 | same |
| Front universal joint, lower cap | (6.6, 13.2, -0.5) | joint center at y 19.5 | joint center at y 14.8 |

- The engine moved 5.5 in forward and 1.3 in down. With the front joint this low it also leans back, 4.2 degrees.
- That settles the open question about the engine's height. The front mounts now sit against the engine where p. 5 fig. 1 has them, and the air cleaner has the height of that figure and clears the hood.
- The front universal joint falls where the published 53.06 in shaft puts it (x 6.3).
- The lower cap was taken to be half of the 3.125 in cross below the joint's center. If the cross is turned in the photo, the center is up to half an inch lower.
- The radiator had to clear the fan. It moved 4.5 in forward together with the air deflectors, horns and regulator, which sit beside it in the pictures. The panel behind the grille is that much shallower now, which is closer to DSCI3909. The radiator's own place has not been measured.

## Contradicted by a picture, not changed

- **Steering linkage.** In DSCI3825 and 3826 the pivot of the idler arm is at (42.4, 10.4, 13.1) and the ball on its end at (49.4, 9.8, 13.4). The model has the pivot at x 44.1, 10.9 in from the middle, on an arm 3.4 in long instead of about 7. The oil filter now runs 2 in into the steering box for the same reason. The arms are SolidCraft solids and the steering box shares their place, so they need their own pass.
- **Third crossmember.** DSCI3825 shows two large and two small holes in it. The model's is plain.
- **Gap between the pedals.** DSCI3903 shows about 1.5 in between brake pad and gas pedal, with the gas pedal nearer the tunnel. In the model the tunnel is in the way.
- **Fuel pump.** 7098-54 p. 52 says cars with Fordomatic have the combination pump with a vacuum booster. The model shows the single pump.
- **Ring gear.** The specifications give 146 teeth, and no figure shows them on the flywheel. The starter's pinion therefore meets nothing in the model.

## Pictures still needed

1. The transmission from the left, from below or through the wheel well: the case, its two levers and both rods.
2. The transmission from the right: the case and the whole filler tube.
3. Behind the carburetor with the air cleaner off, from the left: the throttle linkage and the firewall behind it.
4. The lower end of the steering column with the hood open: selector arm, switch, and the steering box beside the oil filter.
5. The pedals straight on, with a ruler across the brake pad.
6. The fuel pump from the left front.
7. The 1952 Ford shop manual's Fordomatic chapter, for the inside. The 1954 supplement refers back to it.
