// @content {"id":"stub_distress_dark","location":"docs/canon/locations/dark-stretch.md","state_nouns":["call","emitter","lamp"]}
=== stub_distress_dark_scene ===
[STUB] In the Dark Stretch, dimmed lamps mark the distance ahead of the keepers' tender. Its captain needs a decision about closing on a distress call that answers every challenge with the same words: Say again your request. Hold station. Time is burning. A false call exposes your crew; a real one leaves a lamp starving while the answer repeats.
-> stub_distress_dark__menu

=== stub_distress_dark__menu ===
+ [\[STUB\] Send the challenge phrase again, slowly #hint:\[STUB\] Tactics / Recon]
    -> roll("Tactics,Recon", 8, "", -> stub_distress_dark__a1_clean, -> stub_distress_dark__a1_cost, -> stub_distress_dark__a1_fail)
+ [\[STUB\] Cut the emitter quietly before closing #hint:\[STUB\] Electronics / Mechanic]
    -> roll("Electronics,Mechanic", 8, "", -> stub_distress_dark__a2_clean, -> stub_distress_dark__a2_cost, -> stub_distress_dark__a2_fail)
+ [\[STUB\] Ask the captain to hold the tender back #hint:\[STUB\] Leadership / Persuade]
    -> roll("Leadership,Persuade", 8, "", -> stub_distress_dark__a3_clean, -> stub_distress_dark__a3_cost, -> stub_distress_dark__a3_fail)

=== stub_distress_dark__a1_clean ===
[STUB] The captain keeps the tender moving at one speed while a sensor operator compares each answer against the challenge. The repetition exposes a recording. A separate live response gives the captain grounds to close, and the keepers tell other tenders that your crew tested the call before anybody moved toward it.
~ add("Renown", 1)
~ note("gain", "[STUB] Renown +1")
-> stub_distress_dark__after

=== stub_distress_dark__a1_cost ===
[STUB] A live voice finally breaks through the repeated instructions and supplies the missing answer to the challenge. The tender turns toward it. Before closing, its captain hands your crew a lamp-time bill for five hundred credits, then marks that amount paid against the minutes spent waiting for the reply.
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500")
-> stub_distress_dark__after

=== stub_distress_dark__a1_fail ===
[STUB] The answer repeats with exactly the same clipped pause, giving the sensors crew no way to distinguish distress from bait. Challenge traffic stops. Your crew pays one thousand credits to the captain for the time lost; a passive examination of the second emitter is the alternative offered before any closer movement.
~ add("Credits", -1000)
~ note("cost", "[STUB] Credits -1,000")
-> stub_distress_dark__after

=== stub_distress_dark__a2_clean ===
[STUB] Behind the false call sits an emitter slab that wakes, fires its stock reply once more, and goes quiet as your crew cuts the feed. Nothing answers from the dark. The keepers send fifteen hundred credits across for a false emitter cleared without a shot. Then the captain has the dead slab winched onto the tender's deck and lashed down for the keepers' log.
~ add("Credits", 1500)
~ note("gain", "[STUB] Credits +1,500")
-> stub_distress_dark__after

=== stub_distress_dark__a2_cost ===
[STUB] Cutters close a breath too late. An emitter's sub-second burst goes out before the antenna parts, and the surge scorches the coupling on your ship's own antenna. The false call stops mid-word all the same. From the tender's stores the captain sells your crew a replacement coupling at one thousand credits, and the tender's watch keeps listening for a second pulse that does not come.
~ add("Credits", -1000)
~ note("cost", "[STUB] Credits -1,000")
-> stub_distress_dark__after

=== stub_distress_dark__a2_fail ===
[STUB] The first transmitter dies under the cutters. Seconds later the second emitter wakes from somewhere deeper in the dark, repeating the same stock words, and closing on it now would mean closing blind. Five hundred credits go from your crew to the tender for the lamp hours lost. The captain's offer is plain: bring your ship in under the tender's hull and let the keepers' plating take whatever the second one sends.
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500")
-> stub_distress_dark__after

=== stub_distress_dark__a3_clean ===
[STUB] The captain will not go faster. For once, that helps. Held clear, the sensors crew has time to plot where the false call would have drawn the tender, straight into the false emitter's reach. A new course goes onto the chart, wide of that reach, toward the starving lamp. One thousand credits come over from the captain for the hull the tender still has.
~ add("Credits", 1000)
~ note("gain", "[STUB] Credits +1,000")
-> stub_distress_dark__after

=== stub_distress_dark__a3_cost ===
[STUB] Holding station is a logged order on a keepers' tender, and the captain writes it out in full: time, bearing, reason requested by your crew. The hull stops. Beside the entry goes a charge to your crew, five hundred credits for the hold, itemised on its own line. Out in the dark the stock reply carries on, now with nobody moving toward it.
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500")
-> stub_distress_dark__after

=== stub_distress_dark__a3_fail ===
[STUB] Another reading comes off the lamp, lower than the last, and the captain calls an end to waiting. The bow swings toward the call. Fifteen hundred credits are owed to the tender for the delay, and your crew settles them before the turn is finished. What the captain offers instead is a headset on the tender's sensors circuit, so questions can reach the caller while the hull is still moving.
~ add("Credits", -1500)
~ note("cost", "[STUB] Credits -1,500")
-> stub_distress_dark__after

=== stub_distress_dark__after ===
[STUB] Your ship is in the Dark Stretch beside the keepers' tender. The ledger card follows. # summary
-> scene_end
