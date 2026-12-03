// @content {"id":"stub_courier_lampnet","location":"docs/canon/locations/corda-reach-lamp-net.md","state_nouns":["case","lane","parts"]}
=== stub_courier_lampnet_scene ===
[STUB] Corda's Reach, the holding point west of the lamp net. The captain on station has given your crew a sealed case of lamp parts for the keepers' tender, and the tender will not hold past its departure count. A hull's steady running lights hang a hull-length off. If the parts miss the tender, the lamps go hungry and the captain's log puts the blame on your crew. Those lights have not moved.
-> stub_courier_lampnet__menu

=== stub_courier_lampnet__menu ===
+ [\[STUB\] Fly the case in on a slow arc #hint:\[STUB\] Pilot / Astrogation]
    -> roll("Pilot,Astrogation", 8, "", -> stub_courier_lampnet__a1_clean, -> stub_courier_lampnet__a1_cost, -> stub_courier_lampnet__a1_fail)
+ [\[STUB\] Hail the watching hull for its business #hint:\[STUB\] Persuade / Diplomat]
    -> roll("Persuade,Diplomat", 8, "", -> stub_courier_lampnet__a2_clean, -> stub_courier_lampnet__a2_cost, -> stub_courier_lampnet__a2_fail)
+ [\[STUB\] Send the case across by relay buoy #hint:\[STUB\] Electronics / Mechanic]
    -> roll("Electronics,Mechanic", 8, "", -> stub_courier_lampnet__a3_clean, -> stub_courier_lampnet__a3_cost, -> stub_courier_lampnet__a3_fail)

=== stub_courier_lampnet__a1_clean ===
[STUB] Five grey lanes hang in the air of the flight deck, and your ship rides the outermost in a long, unhurried curve. The tender's catcher closes on the case with its departure count still running. Fifteen hundred credits come across from the tender. Its keeper breaks the seal and counts the parts. Then the keeper writes the delivery into the lamp log and countersigns the line.
~ add("Credits", 1500)
~ note("gain", "[STUB] Credits +1,500. The keepers' tender pays your crew for parts delivered on schedule.")
-> stub_courier_lampnet__after

=== stub_courier_lampnet__a1_cost ===
[STUB] The slow curve drinks fuel the whole way round, and the stranger matches it length for length. The hand-off still comes before the count runs out. The parts go across. The fuel does not come back. Five hundred credits buy a line from the captain on station, and until it couples your ship sits light in the tanks and slow to answer.
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500. The captain on station sells your crew fuel to replace what the slow arc burned.")
-> stub_courier_lampnet__after

=== stub_courier_lampnet__a1_fail ===
[STUB] Halfway round, the watching hull slides across the curve and sits there. There is no room left to finish it. The tender cannot wait, and it pulls away east with its catcher empty and the case still sealed in your hold. Its keeper bills your crew a thousand credits for the lost schedule. A short message follows: the tender will take the case at the lamp net marker on its return pass.
~ add("Credits", -1000)
~ note("cost", "[STUB] Credits -1,000. Your crew pays the keepers' tender for the schedule it missed.")
-> stub_courier_lampnet__after

=== stub_courier_lampnet__a2_clean ===
[STUB] The hull keeps the channel short. It gives no name, says only that it is logging traffic, and backs off two lengths. Through the gap, the tender takes the case without a word. Afterwards the captain opens the common channel and tells every crew on the net that your ship held its nerve with a stranger at its shoulder. Two hulls answer with your ship's name.
~ add("Renown", 1)
~ note("gain", "[STUB] Renown +1. The captain on station tells other crews yours kept its nerve under a watching hull.")
-> stub_courier_lampnet__after

=== stub_courier_lampnet__a2_cost ===
[STUB] An answer does come, with a price fixed to it. The hull wants a thousand credits before it says anything, and your crew sends them. Its reply gives no name. With the lane still blocked, the tender swings its catcher around the stern to take the parts. Your ship holds between the two hulls until the tender clears.
~ add("Credits", -1000)
~ note("cost", "[STUB] Credits -1,000. The watching hull charges your crew for its answer.")
-> stub_courier_lampnet__after

=== stub_courier_lampnet__a2_fail ===
[STUB] A comm voice answers before it is asked, loud across every channel, and the tender's receiving instructions drown under it. The keeper shuts the catcher. No case crosses a lane where strangers talk first. For the spoiled run, the captain on station charges your crew five hundred credits. The keeper's last message gives new hail words and a meeting point: alongside the tender itself, at the far end of the fifth lane.
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500. Your crew pays the captain on station for a run the hull's voice spoiled.")
-> stub_courier_lampnet__after

=== stub_courier_lampnet__a3_clean ===
[STUB] The relay buoy slips out on the far side of your ship and drifts the case in behind the tender. The stranger keeps its bow on your ship the whole time. It never sees the hand-off. The keeper signs for the parts, and the tender pays out one thousand credits. When the tender pulls clear, the stranger’s lights still sit a hull-length off.
~ add("Credits", 1000)
~ note("gain", "[STUB] Credits +1,000. The keepers' tender pays your crew for a delivery the watching hull never saw.")
-> stub_courier_lampnet__after

=== stub_courier_lampnet__a3_cost ===
[STUB] The buoy drops the parts into the tender's catcher, swings on, strikes the catcher's frame and splits open. Its casing tumbles away in pieces. The tender leaves with the lamp shipment. That buoy belonged to the captain on station, who bills your crew fifteen hundred credits for a new one. What the captain minds more is logging the lane a second time, now with wreckage where the last pass said quiet.
~ add("Credits", -1500)
~ note("cost", "[STUB] Credits -1,500. Your crew pays the captain on station for the buoy the hand-off broke.")
-> stub_courier_lampnet__after

=== stub_courier_lampnet__a3_fail ===
[STUB] Midway over, the buoy goes dead with the case still clamped to it. On the plot, which never tells your crew where anything is, both of them simply vanish. Finding them takes the captain's crew an hour with a hook, and costs yours five hundred credits. The case comes back sealed. The captain puts your ship first in the queue for a fresh lane check before another launch.
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500. Your crew pays the captain on station for recovering the case.")
-> stub_courier_lampnet__after

=== stub_courier_lampnet__after ===
[STUB] Your ship holds at the lamp net marker, east of Corda's Reach. The ledger card follows. # summary
-> scene_end
