# Steering: the picture behind each part (2026-12-25)

Rule (Stefan, 2026-12-25): only real pictures of a 1954 Ford and what he has supplied. Stefan's car has manual steering.

Pictures used:

- **7098-54**: Ford's 1954 shop manual supplement. p. 74 fig. 1 (the linkage and Ford's names for its parts), p. 97 (idler arm nuts and washers, cotter pins, 9 in from the steering arm ball to the left tie rod stud), p. 152 (torques, sector shaft size).
- **DSCI3825 and 3826**: photos from below a 1954 Crestline Victoria at Sakowski Motors (`https://sakowskimotors.com/wp-content/uploads/2020/09/DSCI<number>.jpg`, link only). Their cameras were fitted to the frame for the Fordomatic work (see [fordomatic-pictures-2026-12-25.md](fordomatic-pictures-2026-12-25.md)); a point seen in both is found where the two rays meet.

That car has power steering: a control valve on the left end of the rod and a power cylinder between the rod and the idler arm bracket (p. 74). Neither is copied. The box, the arms, the tie rods and the frame bracket holes are taken to be the same as on a manual car, which needs checking.

## Measured (x forward from mid wheelbase, y above the road, z to the right, inches)

| Point | DSCI3826 pixel | DSCI3825 pixel | Place | Miss between rays |
|---|---|---|---|---|
| Idler arm pivot | 817, 417 | 649, 543 | 42.4, 10.4, 13.1 | 0.02 |
| Idler arm ball, on the rod | 794, 490 | 638, 578 | 49.4, 9.8, 13.4 | 0.08 |
| Left tie rod joint on the rod | 487, 505 | 437, 590 | 49.0, 9.5, -4.2 | 0.01 |
| Right tie rod joint on the rod | 632, 502 | 530, 587 | 49.3, 9.4, 3.9 | 0.09 |

Expect errors of about half an inch: the photos are 1024 px wide.

## What the model follows now

| Part | Was | Now | From |
|---|---|---|---|
| Idler arm | Pivot at x 44.1, 10.9 in from the middle, 3.4 in long | Pivot and ball as measured, 7.0 in long, pointing straight ahead | DSCI3825, 3826 |
| Idler arm bracket | 3.95 in from pivot to rail | Plate moved in so it meets the rail 1.8 in from the measured pivot | DSCI3825, 3826; rail from p. 66 |
| Rod from steering arm to idler arm | 21.7 in between end studs | 26.8 in, ends at the two arm balls | DSCI3825, 3826 |
| Steering arm ball | Mirror of nothing | Mirror of the idler arm ball, 13.4 in left of the middle. That is 9.2 in from the left tie rod joint, against Ford's 9 in (p. 97) | DSCI3825, 3826; p. 97 |
| Steering box | Worm at x 48, sector end 3.4 in from the ball | Moved 1.3 in back and 0.7 in down so the sector shaft's lower end is level with the idler arm's pivot. Still 12.8 in from the middle so its foot meets the left rail | DSCI3825, 3826 for the height and fore and aft place |
| Steering arm | 3.4 in, straight ahead | 7.5 in, from the sector shaft out to the ball, so it turns 2.5 in toward the wheel | Not seen: it follows from the two above |
| Tie rods | Inner ball 1.3 in ahead of the rod | Inner joint under the rod where the photos show it | DSCI3825, 3826 |
| Steering column | From the old box place | From the new box place to the wheel, which was already placed from photos | |

The arms and rod were SolidCraft solids drawn at the old sizes. Their hubs, eyes, sockets and studs are kept; the web of each arm and the bar of the rod are drawn again to the measured length.

## Still wrong, not changed

- **Oil filter and steering box.** They still overlap by 2 in. With the box against the rail and its shaft over the steering arm, it can only move back by 1.3 in. Either the filter sits elsewhere on the engine or the box is smaller than drawn; neither shows in any picture at hand.
- **Steering arm direction.** On the Victoria the idler arm points straight ahead. If the steering arm does too, the box sits farther out than the rail allows in the model, so the rail, the box or the arm is off.
- **Right exhaust pipe.** Its bend, drawn from the engine figure, runs 0.5 in into the idler arm bracket.

## Pictures needed

1. From below, between the engine and the left frame rail: the steering box, the steering arm and the oil filter in one photo.
2. From below on the right: the idler arm and its bracket on a car with manual steering, and the exhaust pipe beside it.
3. The steering box from above with the hood open, if it can be seen past the filter.
4. A ruler along the steering arm and the idler arm, center to center.
