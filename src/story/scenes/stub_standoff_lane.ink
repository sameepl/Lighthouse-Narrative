// @content {"id":"stub_standoff_lane","location":"docs/canon/locations/hearthline-market.md","state_nouns":["pallet","tag","lane"]}
=== stub_standoff_lane_scene ===
[STUB] Onions fry somewhere above Ring Two's food stalls, and below them a pallet of crates blocks the walking lane. Its loader foreman will not budge: his paperwork names this spot as the drop until receiving opens, and receiving's hired man has stepped across the lane to say it is closed to visitors. The stallholders need the lane clear before the off-shift crowds, or the Exchange sentry logs a closure notice. Both sides look to your crew.
-> stub_standoff_lane__menu

=== stub_standoff_lane__menu ===
+ [\[STUB\] Offer your crew to carry the crates #hint:\[STUB\] Leadership / Tactics]
    -> roll("Leadership,Tactics", 8, "", -> stub_standoff_lane__a1_clean, -> stub_standoff_lane__a1_cost, -> stub_standoff_lane__a1_fail)
+ [\[STUB\] Read the painted lane edge to both sides #hint:\[STUB\] Persuade / Diplomat]
    -> roll("Persuade,Diplomat", 8, "", -> stub_standoff_lane__a2_clean, -> stub_standoff_lane__a2_cost, -> stub_standoff_lane__a2_fail)
+ [\[STUB\] Check the pallet tag against the notice #hint:\[STUB\] Electronics / Mechanic]
    -> roll("Electronics,Mechanic", 8, "", -> stub_standoff_lane__a3_clean, -> stub_standoff_lane__a3_cost, -> stub_standoff_lane__a3_fail)

=== stub_standoff_lane__a1_clean ===
[STUB] The foreman keeps his arms folded while your crew lifts the first crate, then unfolds them to point at the receiving shutter. Crate by crate, the pallet empties against that shutter, inside the line the hire guards. Stallholders wave the first diners through. Behind them, market lines are noisy again. Loaders coming down the ramp ask which crew did the carrying, and the stallholders are glad to tell them.
~ add("Renown", 1)
~ note("gain", "[STUB] Renown +1: the loaders and the stallholders both speak well of your crew")
-> stub_standoff_lane__after

=== stub_standoff_lane__a1_cost ===
[STUB] Arms still folded, the foreman nods at two porters idling by a chandler's stall. They will do it fast, for five hundred credits from your crew, counted into the taller one's palm. Neither says a word after that. They break the load across their shoulders, hand each crate across to receiving's doorman, and stand the empty pallet on its end against the stall wall, where the lane runs clear past it.
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500: your crew pays two porters to shift the pallet quickly")
-> stub_standoff_lane__after

=== stub_standoff_lane__a1_fail ===
[STUB] Arms folded, the foreman plants himself beside the hired man, and between them they close the gap your crew was reaching for. The pallet does not move. A sentry walks down from the Exchange and writes your crew's name on a report: standing in a closed lane. That report goes to the Compact desk on Ring Two. Anyone named on it may answer there, and ask the desk for a lane order the foreman must obey.
~ add("Strain", 1)
~ note("cost", "[STUB] Strain +1: the Exchange sentry reports your crew standing in a closed lane to the Compact desk on Ring Two")
-> stub_standoff_lane__after

=== stub_standoff_lane__a2_clean ===
[STUB] Your crew reads the painted lane edge aloud, stride by stride, while the foreman points at his own paperwork. Sheet and paint agree: his pallet sits two strides over the line. He grunts. His loaders drag it back behind the paint, and bowls still warm from the stalls go out through the gap to the first customers. Before the queue thickens, the stallholders count one thousand credits into a purse for your crew.
~ add("Credits", 1000)
~ note("gain", "[STUB] Credits +1,000: the stallholders pay your crew a settling fee once the lane is clear")
-> stub_standoff_lane__after

=== stub_standoff_lane__a2_cost ===
[STUB] Finger on his paperwork, the foreman argues every painted mark, loud enough to drown out a loader arguing with a scanner two stalls down. At last he takes a stylus and rewrites the drop point on his sheet: inside receiving's line, off the lane. He pays your crew five hundred credits for the settling. The shouting has drawn a sentry. She notes the noise beside your crew's name and sends the note to the Compact desk.
~ add("Credits", 500)
~ add("Strain", 1)
~ note("cost", "[STUB] Credits +500; Strain +1: the foreman pays your crew its fee, but the sentry's note about the noise reaches the Compact desk on Ring Two")
-> stub_standoff_lane__after

=== stub_standoff_lane__a2_fail ===
[STUB] Paperwork raised like a shield, the foreman insists his copy shows an older edge, painted before the stalls spread out. Neither side gives a stride. A sentry ends the shouting with a fine slip, and your crew pays her five hundred credits on the spot. The crates stay put. The current lane plan hangs on the lane notice board, she says; bring a copy back and the foreman will have to move.
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500: your crew pays the lane fine the sentry writes up")
-> stub_standoff_lane__after

=== stub_standoff_lane__a3_clean ===
[STUB] With the foreman watching their hands, your crew holds the pallet tag against the receiving notice. Same bay, same date: the delivery is due, and receiving is closed to visitors, not to deliveries. Receiving's doorman reads both twice and lifts the side gate. Crates trundle inside. The sentry stamps your crew's entry on her slate, kept the peace, and the stall by the water reclaimer sends over a covered pot of beans.
~ add("Strain", -1)
~ note("gain", "[STUB] Strain -1: the sentry stamps your crew as having kept the peace and the Compact desk on Ring Two hears of it")
-> stub_standoff_lane__after

=== stub_standoff_lane__a3_cost ===
[STUB] The foreman's eyes follow every move as your crew turns the tag to the light. Its bay number is smeared past reading, which is why the hire refused it. Re-tagging runs through the sentry's handset, at one thousand credits, and your crew pays. Minutes later a fresh tag is clipped on, the bay printed clear. The hire initials it. The loaders wheel through.
~ add("Credits", -1000)
~ note("cost", "[STUB] Credits -1,000: your crew pays the sentry to have the pallet re-tagged")
-> stub_standoff_lane__after

=== stub_standoff_lane__a3_fail ===
[STUB] Under the foreman's stare, your crew compares tag and notice, and the two name different bays. Nobody nearby can say which is wrong. The sentry chalks a hold mark on every crate and bills your crew five hundred credits for a re-inspection. Chalked, the pallet stays in the lane. That re-inspection is done at the Exchange sentry post, where the duty sentry keeps receiving's bay list.
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500: your crew pays the sentry's re-inspection fee")
-> stub_standoff_lane__after

=== stub_standoff_lane__after ===
[STUB] Your crew stands among Hearthline's Ring Two food stalls. The ledger card follows. # summary
-> scene_end
