# Shop manual pages mined into the data, 2026-12-15

Second full pass over Ford 7098-54 (all scanned pages) and a partial re-read of Fix Your Ford, 2026-12-15. Every value went into `data/1954-ford/` as `unverified` with its page, as a structured `specs` entry on the part, a new part (fasteners included), or an assembly with stated quantities. Readings were taken on the page and again on an enlarged 300 dpi crop. Nothing here is from memory.

What came in: 571 new parts (210 of them fasteners), 530 part specs, 37 new assemblies with 63 stated quantities, 16 knowledge drafts, and additions to 4 walkthroughs. Conflicts are in [README.md](README.md#open-conflicts).

Not done in this pass: Fix Your Ford pp.16-21, 104-109, 114, 119-122 and 130-133 were not re-read (the 2026-12-14 pass in [fix-your-ford-1962.md](fix-your-ford-1962.md) still covers them). Fig. 2 to 4 frame dimensions on pp.65-67 stay out: their 1/32 and 1/64 fractions are not readable in the scan.

## Ignition, distributor, carburetor, fuel pumps (7098-54 pp.5, 38-59, scan PDF 3-12)

### p.5 (PDF 3)
239 V8 section index, bore 3.50, 130 hp, CR 7.2:1. Already in engine.json and kb.json. Nothing new added.

### p.38-39 (PDF 4)
Ch. III section index (Ignition 38, Distributor Minor Repair 41, Overhaul 45, Carburetor Adjustments 48, 8-Cyl Carburetor Overhaul 49, Fuel Pumps and Vacuum Booster 52, Fans and Belts 54, Water Pumps 55, Radiator 56). The six got a relocated distributor, coil and fuel pump and a larger carburetor venturi; overhaul as in the 1952 manual.
New: 1A-12405 (H-11), a hotter plug for slower than normal driving (added to spark_plugs). Gap 0.033-0.037 in on both engines; 25-30 lb-ft with a new gasket, recheck after about 100 miles. HT wire check with a 6 V test lamp (full 6 V, no drop). V8 coil at the right rear corner of the intake manifold. Preliminary coil test about 3/16 in (small fraction, clear at 300 dpi). Wire brackets with rubber insulators and retaining clips (Fig. 3). New parts: wire set, brackets, plug gaskets, coil bolts.
Conflict: six plug gap 0.033-0.037 (p.38) vs 0.034-0.037 already in spark_plugs notes (p.158).

### p.40 (PDF 5 left)
Mostly cited already. New: Ford does not recommend initial timing beyond 6 deg BTDC (V8) or 3 deg (six). V8 timing is advanced by turning the distributor clockwise. Tang and slot are reversed between V8 and six.

### p.41 (PDF 5 right), not cited before
Loadomatic: vacuum only, two breaker plate springs against the diaphragm. On the six, a nylon check ball in the carburetor's distributor vacuum passage. On the V8, a spark control valve on the throttle body (Fig. 7: diaphragm A, valve B, spring C, passage D). The spring is calibrated so the valve operates at 6 1/2 to 7 1/2 in Hg, and the valve closes below about 7 in Hg. New part carb_v8_spark_control_valve and kb-spark-control-valve-v8. Fig. 6 callouts were used for the distributor parts.

### p.42-45 (PDF 6-7)
Mostly cited already in svc-distributor-v8. New: point assembly makeup and spring adjustment direction (toward the pivot decreases tension); chloroform cleaning; causes of metal transfer; condenser held by one screw. Table 1 six FAA-12127-C rows and Table 2 six spring settings (500 rpm/0.5 in Hg/4 deg, 1000/1.8/7 1/2) were not in data yet and are added as distributor specs. Fig. 11 parts list became the asm_distributor_v8 components. Tools on p.45 (T52L-12131-CAD, T52L-12390-CAD, 12132-B-1, 12132-A) are kept in notes only.

### p.46-47 (PDF 8), not cited before
Shaft min diameter at the bushing is 0.4675 in. Bushing max ID is 0.4690 in. Bench shaft end play (collar to housing) is 0.020-0.024 in. Gear location is 4.991-4.996 in, from the bottom face of the gear to the bottom face of the mounting pad. Drill 1/8 in for the collar and gear pin holes in a new shaft (Fig. 19 label is small; the text "1/8" is clear). Tools: 12132-A and adapter (60 deg chamfer), 12132 burnisher, gauge 12390-D (GO side against the distributor), fixture T52L-12390-DED, T52T-12132-DJD. The pin hole is at right angles to the tang, with the tang opposite one tooth space.
Inside-manual discrepancy: the ground wire goes under the screw "adjacent to the pivot" (p.46) and under the screw "furthest from the adjustment slot" (p.42). Probably the same screw. Noted on the parts, not raised as a conflict.

### p.48 (PDF 9 left)
Table 3, installed in the engine: V8 FAE-12127-A end play 0.002-0.004 and backlash 0.003-0.005; six FAA-12127-C end play 0.005-0.008 and backlash 0.003-0.005. New to data. The dial indicator sits on the rotor about 5/8 in from the center. Idle mixture 1 1/2 turns is already cited.

### p.49 (PDF 9 right)
Partly cited. Used for the carburetor removal list (spacer, hold down nuts and lockwashers), float gauge T52L-9510-AHD, and the Fig. 22 component names.

### p.50-51 (PDF 10), not cited before
Drill sizes for cleaning: upper idle feed holes No. 60 (0.040) and No. 65 (0.035); lower idle discharge holes No. 56 (0.0465); distributor vacuum hole No. 56 (0.0465); spark control valve bore passages No. 31 (0.120). Main jets: No. 56 at sea level, 54 from 5,000 to 10,000 ft, 52 above that. Four new nozzle bar gaskets. Nozzle bars go in with the high end toward the bowl. The two long clamp screws go on the pump discharge side. Three throttle body screws with lockwashers. Idle needles start at 1 1/2 turns. Main jet tool T52L-9594-AAD. Don't clean the power valve or the spark control valve in solvent. No carburetor torques are printed.

### p.52-53 (PDF 11), p.53 not cited before
Fuel pump: 4-5 psi at 1000 rpm; the inlet vacuum test at idle should rise to 6 in Hg; one pint in 45 s or less. Mounted on the left side of the front cylinder cover with two screws. Vacuum booster: at least 10-14 in Hg at about 2000 rpm, gauge on the wiper connection. The combination pump procedure runs onto p.54, which is not in the scan.
Fig. 28 S-numbers, read enlarged: 31628-S, 34803-S, 26466-S, 352896-S, 352897-S, 34806-S, 24466-S. The figure does not identify each one. "26466-S" and "24466-S" look alike and may be a misprint or misread. They are kept in notes and verify_items only.
Conflicts: inlet vacuum 6 in Hg (p.52) vs 10 1/2 in in the existing fuel_pump notes (p.157), possibly a different measurement. Test speed 1000 rpm (p.52) vs 1800 rpm (Over-Drive sheet).

### p.58 (PDF 12 left)
Blank service letter reference form. Nothing to extract.

### p.59 (PDF 12 right), not cited before
Part Two Ch. I Fordomatic index and 1. Modifications. A new flywheel assembly replaces the flex plate. Six bolt holes, one offset (Fig. 1 dimension .100/.102 in, read enlarged). Two drive plates 180 deg apart, three rivets each. Six throttle linkage unchanged. Added asm_fordomatic_flywheel with no parent, since there is no transmission assembly in assemblies.json.

### Unreadable or left out
- Fig. 19 drill label (p.47) is blurred, but the text gives 1/8 in.
- No torque values for any distributor, carburetor or fuel pump fastener appear in these pages.
- Quantities are given only where printed.

## Fordomatic, frame, front suspension, alignment (7098-54 pp.60-73, scan PDF 13-20)

### PDF p.13 (book pp.60-61): Fordomatic linkage revisions and adjustments
Read from 300 dpi crops. New: Fordomatic V8 linkage parts named in fig. 3 / fig. 4 / fig. 5, manual shift rod clevis 2 turns CCW, throttle control rod clevis 2-1/2 turns CCW (3 turns if slipping, max 3-1/2), pedal height 3-13/16 in toe board to pedal ball center, tool T54L-77230-A, six Fordomatic idle 440-460 rpm (not stored on a part since the repo models the V8 carb; listed in verify_items). Idle 445-455 V8 already in svc-idle-carburetor-v8.
Not added: anti-stall dashpot and starter neutral switch as parts (named but no data; possibly in other slices' fuel/electrical scope).

### PDF p.14 (book pp.62-63): end of throttle linkage adjustment, Fordomatic replacement
Done. New: six Fordomatic pedal height 4-5/16 in (top of pedal to floor board, enlarged, the 5 is slightly soft but reads 5), removal/installation procedure changes from the new flywheel; torques flywheel to crank 75-85 (matches existing kb V8 flywheel figure), converter housing to engine 40-45, drive plate to converter cover 25-28; tool T52L-7950-A (fig. 7); grease M-4648-A; ATF Type A; engine lowered 3/4 in.
Unreadable: fig. 8 tool number (looks like T49?-7657-AAD, third character blurred) left out.

### PDF p.15 (book pp.64-65): Running gear intro, frame
Done. Text page 64 read fully: frame construction per body, tolerances 1/8 in, diagonals 3/16 in, lower arm bolt hole centerline parallel within 0.040 in, heat no more than dull red, reinforce or replace.
Page 65 figs. 1 (coupe, Tudor, Fordor) and 2 (Sunliner) frame dimension drawings: NOT extracted. Whole inches are legible (e.g. 178, 175, 152, 125, 111, 88, 69, 51, 39 longitudinal) but almost every value has a 1/32 or 1/64 fraction that is unreadable even from the native embedded image (about 230 ppi) upscaled 3x, on both PDF 15 and PDF 16. Small labels such as "C of holes must be parallel with C of car within ..." are also unreadable. Needs a better scan or the paper book.

### PDF p.16
Repeat of PDF p.15 (book pp.64-65), a second photo. Used only to cross-check the 3/16 in diagonal figure and the frame dimension fractions (still unreadable).

### PDF p.17 (book pp.66-67): frame figs. 3 and 4, frame repair, front suspension intro, figs. 5 and 6
Done. Figs. 3 (Country Squire, Country Sedan, Ranch Wagon, Courier) and 4 (Victoria, Skyliner) frame dimensions: not extracted, same reason as p.65 (fractions in 1/32 and 1/64 unreadable).
Text: 1/8 in crack stop hole, arc welding with mild steel coated electrodes, welds lengthwise, hot rivets. Front suspension description: torsion type natural rubber bushings (do not lubricate), two lube points per side, shims between upper inner shaft and frame set camber and caster.
Fig. 6 exploded view read from the native embedded image (about 233 ppi) upscaled, and again from the 300 dpi render. Basic numbers read: upper arm 3082, inner shaft 3056, shim 3043, bushings 3068 and 3087, washers 3090 and 3091, bolt 351759-S, nut 33947-S, insulator 5415, spring 5310, bumper RH 3019 LH 3020, upper ball joint 3049, cover 3054, dust shield 3055, seal (no number), retainer 3058, spindle arm RH 3130 LH 3131, spindle assembly 3105, lower ball joint 3050, cover 3069, retainer 3070, lower arm RH 3078 LH 3079, bolt 3057 (twice), spacer 3054, bushing 3048 (twice), mounting plate 18072, bushing 3025 (not added: unclear what it is).
Not added: unnamed S-number hardware in fig. 6 because the leader lines do not say what each is: 34811-S, 34849-S (third digit soft), 33846-S (soft), 33800-S, 34847-S, 24523-S, 87908-S, 34033-S, 72035-S, 357629-S, 34032-S, 356694-S, 34034-S, 72054-S, 351129-S, 355635-S (soft), 34809-S (soft), 351761-S.
Conflicts recorded: 3069 (fig. cover vs repo lower inner bushing), 3048 (fig. bushing vs repo washer kit), 3056 vs 3047 shaft kit.

### PDF p.18 (book pp.68-69): front suspension operation and replacement
Done; all numbers re-read enlarged. New: lower ball joint wear limit (under 8 lb spring scale pull at cotter pin hole means replace), upper ball joint 25-40 lb-in turning torque, lower arm bumper nut 20-35 lb-ft, lower stud nut 100 lb-ft then to cotter pin hole, leg bolt nuts 55-75 at normal load (already in kb-torque), inner shaft end nuts 60-75 (already in kb), lower ball joint to arm 65-90 (already in kb). Tools T54P-3006-A (fig. 7), T54P-3044-A details 5, 6, 7, 12 (figs. 8, 9). Lower arm front bolt shims, spring flat end up, bushings in pairs.

### PDF p.19 (book pp.70-71): upper arm install, spindle, stabilizer, start of wheel alignment
Done. Upper ball joint to arm nuts 28-45 lb-ft (clear when enlarged) CONFLICTS with 28-43 in the p.152 torque table already in kb-torque. Upper stud nut 80 then to cotter pin, inner shaft to frame nuts 65-90, upper bumper nut 20-35, spindle arm/brake carrier plate nuts upper 28-43 and lower 70 then to cotter pin (matches kb), stabilizer bar to frame bolts 20-35 and link bolt lock nuts 20-35 (new), insulators coated with brake fluid or petrolatum. Alignment checking preliminaries (level floor, tires, straight ahead chalk marks) are procedure only.
Tool details in figs. 10 to 13: T54P-3044-A details 6, 9, 10, 8 (fig. 11 detail number blurred).

## Power steering (7098-54 pp.74-98, scan PDF 21-34)


### Page by page
- p.74 (PDF 21 L): chapter intro, linkage type power steering optional on 1954 passenger cars; component figure.
- p.75 (PDF 21 R): pump (rotor type, single V-belt from crank pulley; V8 support bracket on front of block, six on generator bracket; slotted adjusting bracket), 6-lobe drive and 7-lobe driven rotor in cast steel body, sealed ball bearing, lip seal, bronze bushings; flow control valve, relief valve, orifice plate, outlet fitting with neoprene seal, two dowels. V8 reservoir construction.
- p.76 (PDF 22 L): reservoir cover, gaskets, O rings, dipstick on filler cap; six reservoir (element support bolt, return pipe). Control valve construction (sleeve, housing, centering spring cap, adapter plate, ball stud, seats, socket tube, stop plug, stop screw, spool bolt, self-locking nut, seals and bushings, check valve, ports).
- p.77 (PDF 22 R): power cylinder (rod insulators, seals, snap ring, stud mount with two bushings, vent tube with check valves); linkage (bracket on RH rail, torsion bushings, roll pin, sleeve clamp bolt). 75 percent assist; flow limited to about 2.0 gpm.
- p.78 (PDF 23 L): oil flow figures only; 2.0 gpm repeated.
- p.79 (PDF 23 R): 30-50 psi straight, up to 300 psi turning in motion, about 400 psi stationary, relief 700-900 psi; spool travel about 0.060 in each way.
- p.80 (PDF 24 L): centering spring holds until about 4 lb at the rim; reaction chambers; road shock; recovery.
- p.81 (PDF 24 R): manual operation; inspection at pre-delivery: ATF Type A to full mark, relief valve buzz, max 30 s on stops, leak points, torque check (piston rod nut 40-50 lb-ft, locknut 40-50 in-lb finger tight plus 1/3 turn, cylinder stud nut 60-70 lb-ft). 1000 mile level and belt check.
- p.82 (PDF 25 L): oil changed only for repairs; filter element every 25,000 mi (procedure); turning effort max 12 lb; pressure test with Tool T53P-33610-A, 700-900 psi on the stops.
- p.83 (PDF 25 R): valve closed max 15 s; interpretation of test; diagnosis: roll pin, idler bushings, steering gear worm bearing preload 1/2 lb and mesh 1 lb (the 1/2 is partly in the gutter), spool stop screw, centering nut snug then back off max 1/4 turn.
- p.84 (PDF 26 L): noise, chatter, rattles, loss of assist; fig 12. No numbers.
- p.85 (PDF 26 R): pump removal; fig 13 exploded parts list.
- p.86 (PDF 27 L): disassembly: two cap screws (V8 reservoir/orifice reinforcement), three bracket to body screws, two cover screws; Tool 9400-B; bearing press with a x/16 in socket (numerator unclear, not used).
- p.87 (PDF 27 R): clearances: between rotors max 0.008 in, rotor top to body max 0.0025 in, driven rotor to insert max 0.008 in. Flow control valve spring 14 lb plus or minus 1 1/2 lb at 1 x/64 in. UNCERTAIN: height numerator looks like 13 but is too small to be sure; recorded in a note only.
- p.88 (PDF 28 L): relief spring 29-32 lb at 1 3/16 in (clear on enlargement); assembly; seal tools T53L-200-A and T53P-33623-A; outlet fitting 30-35 lb-ft; five pump screws 30-35 lb-ft; pulley screw 18-20 lb-ft; four orifice O ring grooves; V8 reinforcement screws 8-11 lb-ft; orifice body and six support bolt "securely" (no torque).
- p.89 (PDF 28 R): installation; belt 1/4 in deflection under 5-7 lb thumb pressure; adjusting bolt 30-35, bracket to support bolt 20-25, hose fittings at pump about 30-35 lb-ft; bleed procedure. Control valve removal starts.
- p.90 (PDF 29 L): control valve removal and disassembly (two cap bolts, two sleeve bolts, safety wire).
- p.91 (PDF 29 R): spool to housing clearance 0.0002-0.0009 in; check valve and hose seat replacement (3/8 in tap for return and cylinder seats, 1/4 in for pressure seat).
- p.92 (PDF 30 L): reassembly; sleeve bolts 25-30 lb-ft; centering nut back off max 1/4 turn.
- p.93 (PDF 30 R; read on PDF 31 R where the gutter is clearer): spool travel 0.060 in; cap bolts 10-15 lb-ft; lock wire opposite dust shield; about four threads showing; 9 in ball stud distance; sleeve clamp bolt 30-35; ball stud nut 50-60.
- p.94 (PDF 32 L): wheel position, 12 lb max pull; power cylinder removal; rod seal removal (Tool 9400-B, air), installed with 7/8 in deep wall socket.
- p.95 (PDF 32 R): cylinder check valve (1/4 in tap), hose seats (3/8 in tap, installed with a 5/8-18 bolt); installation: stud nut 60-70 new, 50-60 used; rod nut 40-50 lb-ft, locknut 40-50 in-lb; short hose to forward port; ATF Type A; bleed.
- p.96 (PDF 33 L): idler arm kit (arm, bushings, washers, nuts, cotter pins); bushing tools T53P-3355-B, T52L-6306-AEE.
- p.97 (PDF 33 R): idler arm castellated nuts 50-60; rod and cylinder stud serviced as an assembly; spindle connecting rod stud nuts 50-60; sleeve clamp bolt 30-35; cylinder vent tube to the front.
- p.98 (PDF 34 L): hugnut 60-70 new / 50-60 used; LH connecting rod clamp ears forward, bolts vertical; idler bracket: two long bolts with nuts 30-35 and one bottom bolt 30-35; idler nuts 50-60. End of chapter.
- p.99 (PDF 34 R): Brakes chapter, out of this slice.

### What is new
- No Ford PART numbers are printed in these pages (only service tool numbers: T53P-33610-A, 9400-B, T53L-200-A, T53P-33623-A, T53P-3355-B, T52L-6306-AEE). So every new part has an empty ford_numbers list.
- 54 new parts (pump and reservoir internals, control valve internals, power cylinder pieces, PS linkage rod, bracket, bushings, hoses, plus fasteners named in the text).
- 4 new assemblies: asm_power_steering (parent) with asm_ps_pump, asm_ps_control_valve, asm_ps_power_cylinder.
- kb-power-steering-maintenance.


### Conflicts
None found. Notes:
- The power steering spindle connecting rod stud nuts are 50-60 lb-ft on p.97, while conventional tie rod ends in steering_tie_rod_end are 45-55 (p.152). the E pass's p.152 reading also gives 50-60 for the power steering case, so this is a real difference between the two systems, not a conflict.
- p.81 gives 60-70 lb-ft for the cylinder stud nut without the used-nut figure that p.95 and p.98 give (50-60). Not a conflict.
- p.83 worm bearing preload 1/2 lb and mesh 1 lb fall inside the existing steering_worm_shaft ranges (1/8-5/8 lb, 1-1 5/8 lb).

### Unreadable or uncertain
- p.87 flow control valve spring compressed height: 1 x/64 in, numerator probably 13, not certain. Left out as a value, mentioned in the spec note.
- p.86 bearing press socket size x/16 in: numerator unclear, not used.
- p.83 "1/2 pound" preload: fraction partly in the gutter, reads 1/2.
- No pages unreadable.

### Not used
Shop tools and tap sizes are only in notes, not as specs. No walkthrough file was written; a power steering service walkthrough (fluid check, filter, belt, pressure test, bleed) could be built from the kb entry and specs later.

## Brakes, power brakes, electrical, instruments, accessories, power windows (7098-54 pp.100-127, scan PDF 35-46)

The PDF's native image resolution is 207-276 ppi, so 300 dpi renders are the maximum detail available.

### Pages done
- p.100 (PDF 35 left): drum brake adjustment. Already in svc-drum-brake-inspect-adjust. New: apply Lubriplate where shoes contact carrier plate if the wheel does not turn freely (walkthrough_updates).
- p.101 (PDF 35 right): Power brakes intro, construction, Fig. 2 installation (labels: master cylinder, stop light switch, booster hose, booster assembly), Fig. 3 exploded booster with part numbers. All new.
  - Blurred labels, numbers left out (approximate readings in part notes): slave cylinder body (~2425), piston (~2368), cup (~2408), retainer (~2423), spring (~22418), end plug gasket (~351284-S), end plug (~2369). Rear body 2329 and disc 2308 given but flagged uncertain.
  - BOLT-24344-S, WASHER-34905-S are next to the control valve air inlet in Fig. 3; their exact use is not stated.
- p.102-103 (PDF 36): booster construction, operation, Fig. 4 sectional view, repair (removal, disassembly, inspection, assembly, installation), serviceability tests. New: vacuum 18 to 21 in. at idle; check valve leak = more than 1 in. drop in 15 s; hold pedal 1 minute test; four control valve body bolts. kb-power-brake-booster-service-1954 added.
- p.104 (PDF 37 left): blank service letter reference form. Nothing to extract.
- p.105 (PDF 37 right): chapter index, starter removal (rubber seal and rubber cement, V8 may need idler arm bracket dropped, Fordomatic dipstick tube bracket under starter side mounting bolt), generator regulator intro.
- p.106-107 (PDF 38): mostly already in repo (Table 1 re-read: matches svc-charging-system-check exactly). New: Fig. 3 labels (circuit breaker, charge indicator light, ground return through engine frame), regulator temperature compensation note, thermometer Tool T50T-10505-A, parking lamp and tail/stop lamp parts (three screws each), dome light.
- p.108-109 (PDF 39; PDF 40 is a duplicate scan of the same spread, checked at thumbnail): Fig. 9 instrument panel light locations, headlight wall screen A 58 11/16 in, B 14 9/16 in, road light A 37 1/2 in, B 3 1/4 in, 25 ft; horns (Mainline one horn, left), horn relay on left air deflector; instrument cluster contents; speedometer removal (three clamps, two screws, four gaskets); Fig. 1 cluster circuit wire colors (kb text only).
- p.110-111 (PDF 41): speedometer disassembly with Fig. 4 numbers 17310, 17319, 17318, 17255, 17317, 17314, 17313 (all sharp); gauges (two wires, two screws each); circuit breaker relocated to engine compartment above master cylinder, interior light fuse beside it; Fig. 5 wiring key (kb text only); charge indicator and oil pressure light descriptions and tests (6 V at socket center contact); Fig. 7 charge circuit colors (text only, in asm_charge_indicator notes).
- p.112-113 (PDF 42): radio tube locations (Fig. 1) for 4BF, 4MF, 4SF; Table 1 FDA-18805-A / -B1 / -B2; receiver and speaker mounting; heater types (Dole vacuum valve, Ranco bellows valve), blower removal (release key, three wire connectors, four motor screws). All new.
- p.114 (PDF 43 left): blank service letter reference form.
- p.115 (PDF 43 right): Bodies chapter index (power windows p.123, power seats p.128, Country Squire p.131); grille removal; deck lid bumper chalk adjustment. All new. Fig. 1 and Fig. 2 referenced but appear on p.116 (not in this scan range).
- Scan gap: PDF 44 is p.124-125, so book p.116-123 (convertible top, Skyliner, start of power windows) are not in this PDF.
- p.124-128 (PDF 44, 45, 46 left): power windows. Operating principles, type A and B front and rear regulators, quarter window regulator, trouble shooting. All new. Fasteners with counts (no torques printed anywhere in this section). Conflict: front type B regulator cap screws 4 (p.125) vs 3 (p.126). Fig. 9 (basic circuit) is on a page not in this scan.

## Specification tables pp.151-157 (scan PDF 48-51)

### Pages done
- p.151 (PDF 48): done.

### p.151 (PDF 48)
- Wheels and tires table, brakes table, alignment table. All read enlarged.
- Torque: wheel nut 65-75 lb-ft only. Added fastener part `wheel_nut` (no assembly: `wheel` is not in any assembly; suggest a future wheel assembly).
- Structured specs added to wheel, front drum, front shoes, front wheel cylinder, master cylinder. New parts `brake_rear_shoes` and `brake_rear_wheel_cylinder` (rear lining and 7/8 in cylinder were only in drum or front cylinder notes).
- New values: lining area 97.60 front, 75.90 rear, 173.50 total (passenger); wagon and Courier brake table put in kb draft `kb-brakes-wagon-1954`; 6.70 x 15-6 tire pressures 30/27 and 7.10 x 15-6 25/30; load capacities.
- Lining wear limit: re-read at 300 dpi and 5x enlargement. Numerator "1", denominator two digits, likely 32 but smeared. Left out.
- Alignment values agree with kb.

### p.152-153 (PDF 49): done
- PDF 49 is a two-page spread; rotate the 300 dpi render so page 152 is on the left.
- Steering, power steering, front suspension and rear axle torque tables read enlarged. All values agree with kb-torque and part notes.
- New torques not in data before: steering gear housing cap and cover 12-15, column bracket to instrument panel 5-7, shift column clamp 12-15, shift tube bracket 8-11, the whole power steering table (14 rows; piston rod locknut marked inch-pounds; power cylinder stud nut 60-70, used nut 50-60), the rear axle torque table.
- New fastener parts for every row; placed in asm_steering_gear, asm_steering_linkage, asm_upper_control_arm, asm_lower_control_arm, asm_front_suspension, asm_front_brake. Proposed asm_power_steering and asm_rear_axle. Shift fasteners and rear spring clip nuts left without assembly (none fits).
- Rear axle part numbers (8A-4211, 8M-4211, 8A-4215, 8M-4215, OA-4228, 8M-4228, OA-4230, 8M-4230) were nowhere in data; added parts. Ring gear table (backlash 0.003-0.008, runout 0-0.003, pinion bearing 22-28 lb-in new car, used 13-18, wagon 8-12) added.
- Steering gear: sector shaft max OD 1.1245 in and bearing types are new. Sector shaft end play row reads "No Perceptible. With Power Steering 1/8-5/8 lbs."
- Front spring footnote: mean to low limit springs carry a white paint stripe over at least 4 coils. New.
- Rear springs: AB-5560-L and -M added to ford_numbers (were only in notes); 9 leaves, 1040-1100 lb, 165-175 lb/in.
- Engine general: matches kb-engine-specs. New: compression pressure 130 psi V8 / 120 six (WOT, warm, plugs out), taxable hp 39.2 / 31.5. Oil capacity 5 qt V8, 4 qt six plus 1 with filter.

### p.154-155 (PDF 50): done
- Spread; all tables read enlarged.
- Full engine torque table read (6 and 8 cyl columns). New V8 rows not in kb-torque: oil pump cover plate 12-15, camshaft thrust plate screws 12-15, valve chamber cover 2.0-2.5, oil pump to oil pan tube nut 10-12, crankcase ventilation outlet cover bolt 3-5, valve pushrod chamber cover 2.0-2.5 (six 15-20 inch-pounds), exhaust manifold listed separately from intake (both 23-28). Water pump row reads "to cylinder block or front cover" 12-15.
- Six-cylinder column values differ in places (main bolts 95-105, oil pump to block 30-35, front cover 6-9, water outlet 23-28, rocker shaft 45-55, water pump 23-28). Kept only in fastener notes; no six fastener parts added.
- 22 V8 fastener parts added and placed in the 239 assemblies; flywheel part added (no flywheel record existed): face runout 0.005, ring gear runout 0.010, max refacing 0.045.
- Valve table: EBP-6505 is printed on both the 223 and 239 rows. Still no intake/exhaust split. New: min stem dia 0.3415 int / 0.3405 exh, min head thickness 0.030, seat angle 45.
- Head: seat runout 0.002, max guide bore 0.344 (six 0.3435), oversize guide bore 0.030. New.
- Block: out of round 0.0005 new.
- Piston fit for new piston/used bore 0.002 and used/used 0.0025 (5-10 lb pull). New.
- Cam: center journal runout 0.005 max with ends supported. New. Six cam EBP-6250 lift 0.340.
- Main bearings: footnotes give selective fit ranges (EAG-6331 0.0016, 1CM-6331 0.0020). Still no engine named; numbers added to engine_main_bearings_239 as ford_numbers with that caveat in the note. They may need to come out once the parts book says which engine they fit.
- V8 oil pump: bushing/shaft 0.001-0.0024, gear backlash 0.002-0.004, driven gear/shaft 0.001-0.002. New. Still no pump number.
- Clutch: Police Interceptor AD-7550-A 11 in (mandatory) added as part; police/taxi AE-7550-B 10 in with either engine.
- Snap rings 8M-7030-A..D and 8M-7160-A..D (overdrive) added as parts (no transmission assembly exists; left unassigned).

### p.156-157 (PDF 51): done
- Spread; all tables read enlarged (generator table additionally at 1.8x).
- Clutch pressure plate: six 1A-7563-A (9.5 in, aluminum spring color, pedal 7/8-1 1/8) and police/taxi AD-7653-A (11 in) are new. The police number prints basic 7653 in a 7563 table; kept as printed, flagged as a possible misprint.
- Transmission gear ratios and standard transmission checks (not in data before) put in kb draft `kb-transmission-1954`.
- Fordomatic bushing table: 12 service numbers (1P-...) added as parts with installed bushing ID wear limits. Footnote on the pump bodies and drive gear (crescent contact) added to those notes.
- Fordomatic torque table: 39 rows, all added as fastener parts in proposed `asm_fordomatic`. Inch-pound rows: front pump cover screws, rear pump cover screws, governor screws, pressure regulator studs/cover, control valve body screws. Starter attaching bolts 15-20 and rear U-joint flange bolts 20-25 are in this Fordomatic table; I did not assume they apply to standard-transmission cars.
- Cooling: AD-8005-G-J and AD-8005-H (15 qt) were only in walkthrough text; added part `cooling_radiator_15qt` (engine not named). EAA-8620-B belt and EAA-8512 impeller (0.020-0.030) new; engine not named. Pressure 6 1/4-7 3/4 lb all cars.
- Carburetor altitude jets (V8 54/52, six 64/62) and the six's standard nozzle bar float setting 1.322-1.353 in are new.
- Fuel tank 9002-B (Ranch Wagon and Courier) is printed without a prefix; 19 gal. Not added as a part (no prefix).
- Generator: FAA-10002-A/-B added as ford_numbers on `generator` (service replacements). New parts: V8 pulley FAB-10130-A, bracket 8BA-10151-C, armature FBC-10005-A (into asm_charging); six pulley/bracket/armature (one record); Police Interceptor generator FBA-10000-A (280 W, 40 A at 1000, service FBA-10002-A, field FBA-10175-A); FAD-10002-A 60 A generator (application not stated). Field numbers for FAA/FBC and FAD rows: first character clipped by the table rule (?1A-10175-A, ?BA-10175); left out.

## Alignment p.72-73, power seats and Country Squire pp.128-131, electrical tables pp.158-159 (scan PDF 20, 46-47, 52)

### Pages done
- PDF 20 (book pp.72-73): done.

### PDF 20 (pp.72-73): wheel alignment
Read fully at 300 dpi, all fractions re-read enlarged (caster 0 to 1 deg, max diff 1/2; camber 1/4 to 1-1/4 deg, max diff 1/4; toe-in 1/16 to 1/8 in; caster 1/16 in shim = 1/2 deg; camber 1/16 in at both bolts = 1/4 deg; shims 1/32 and 1/8 in; stack difference max 1/8 in; total stack max 9/16 in; inner shaft bolts 65-90 lb-ft).
Every one of these values is already in the B pass (susp_upper_arm_shim specs, kb-wheel-alignment-1954, steering_tie_rod_sleeve note, rear spring parts from fig. 19) and my readings agree with B on all of them. Nothing new added from this page. The 9 in 9/16 is slightly soft in the scan but reads 9 (B read it the same way).
Not added: fig. 15 steering wheel alignment marks and the reference to page 176 of the 1952 shop manual for spoke centering (procedure only).
- PDF 46 right half and PDF 47 (book pp.128-131): done.

### PDF 46 right (p.128 right column, p.129) and PDF 47 (pp.130-131): power seats, Country Squire
the D pass had no power seat entries (only power windows ending on p.128), so all of this is new.
Read at 300 dpi; text is sharp. No part numbers and no torques are printed in the power seat section.
- New assembly asm_power_seat with 17 parts (body_ps_*): horizontal and vertical regulators (each with its own motor), vertical assist spring, vertical cam link, horizontal and vertical equalizer bars, RH and LH track assemblies, seat frame, seat frame nuts (4), track to floor pan stud bolts (4), clevis pin and key, floor bracket, relays (2), control switches (2), circuit breaker (left hand side cowl per fig. 19), seat side shields (2).
- Fig. 19 wiring: key read (B, B-W, G-Y, R, Y, Y-G). Only the key and the breaker feed (battery terminal of starter relay) are recorded, in kb text. Per terminal routing NOT recorded: the leader lines cross and I could not trace each wire to a terminal with confidence. Needs a human trace if wanted.
- kb-power-seat-1954 (draft).
- Country Squire (p.131): fibre glass trim rails, sealer M-5398-B (enlarged, clear), oval head screws with cap, seal and retainer, tail gate rail serviced as assembly, blind sleeve nuts. New assembly asm_country_squire_trim_rails (4 parts), kb-country-squire-trim-1954. Note that 1952/1953 shop manual Country Squire procedures apply. Section 6b (wood grained transfers) continues on p.132, not in my pages.
- Possible overlap: the power seat circuit breaker may be the same physical unit as something in other slices; D's power window breaker (body_pw_circuit_breaker) is described as an assembly with a bus bar; no location given there, so kept separate.
- PDF 52 (book pp.158-159): done.

### PDF 52 (pp.158-159): generating, starting, ignition, lights and horns, Interceptor carburetor, tools
Read every table at 300 dpi and again enlarged 1.2x to 5x. Much of p.158 was already in the repo as notes (battery, starter, regulator, coil, distributor, plugs); I added structured specs and the parts that were only in notes.
- New parts (11): starter_drive 1CM-11350-G, starter_brushes 18-11055 (spring 48-56 oz is new), starter_armature 52-11005, starter_field_coil_lh 18-11083, starter_field_coil_rh 18-11085 (all five into asm_starting); regulator_special 8BA-10505-A (7.1-7.3 V, 55-60 A; no assembly); headlamp (34 9/16 in high, 29 5/16 in from car center line; basic 13002); road_lamp (23 1/4 in, 18 3/4 in); horn_high_pitch (FAB-13832-E, FAC-13832-A*, FAC-13832-B*), horn_low_pitch (FAB-13833-B*, FAB-13833-C*, FAC-13833-E), * = service assembly, 12-14 A at 6.2-7.2 V; fuel_carburetor_interceptor (specs only, no number).
- Horns: the table gives pitch, not side, so the numbers are on two separate catalog records and only a note goes on D's horn_lh/horn_rh. Merge them once the side is known.
- parts_update: starter, battery (20 hr rate is new), regulator, coil (240 / 21000 turns new), distributor (WOT advance and the six's FAA-12127-C advance curve are new), dist_v8_condenser (A's id; FAB-12300-A added as ford number, leakage 5 megohm, series resistance 1 ohm), spark_plugs, horn_lh, horn_rh.
- kb-special-tools-1954: ten tools in table 14. The Illustration Page No. column is skewed relative to the rows in the photo, so page numbers were NOT matched to tools.
- Conflicts: FAE-12127-A advance at 200 rpm is 0 here vs 0 to 1/2 in the walkthrough (p.44 table); horn draw 12-14 A here vs 16 A on the AMA sheet; 2 x 29 5/16 = 58 5/8 in vs D's wall screen 58 11/16 in; starter drive "Used On FAG-11001-B" (as printed, sharp) vs starter FAC-11001-B (likely misprint).
- Unreadable, left out: Interceptor primary stage venturi diameter (reads 1 1/?? with a two digit denominator, probably 32, blurred at 5x) and the fuel level tolerance (1/2 plus or minus 1/??, same blur). Starter cranking speed column has an asterisk whose footnote is not on the page.
- The Engine Idle Speed, secondary throttle diaphragm and carburetor torque tables sit under the Interceptor Carburetor Specifications block without their own Interceptor heading; I attached them to fuel_carburetor_interceptor and say so in its notes (research/shop-manual-supplement-1954.md already notes this ambiguity for the idle speeds).

