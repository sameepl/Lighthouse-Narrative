VAR k2_records_saved = false
VAR k2_people_first = false
=== slice_k2_hab_scene ===
The traffic hab sits on the inner shoal, a squat drum ringed with antennae, and nothing on it answers your ship’s hails. # bg:skirmish
An unmarked cutter is already on the approach. No transponder, no name, its nose set for the hab’s docking arm.
Then the traffic counter opens a channel, and a woman’s voice reads as if from a log.

“Captain. Our air seals are failing. We sold the lane recordings to pay for them, and they are failing anyway. There is no cash left aboard. What our people cannot carry off, the council has voted to whoever comes in clean: stores and decks. Keep that one off my arm and I will open you a route.”
-> slice_k2_hab__intercept
=== slice_k2_hab__intercept ===
+ [Run the cutter down #hint:Pilot / Astrogation]
    -> roll("Pilot,Astrogation", 8, "", -> slice_k2_hab__i0_clean, -> slice_k2_hab__i0_cost, -> slice_k2_hab__i0_fail)
+ [Open fire to drive it off #hint:Gunnery / Tactics; Pursuit +1 on any outcome]
    -> roll("Gunnery,Tactics", 8, "", -> slice_k2_hab__i1_clean, -> slice_k2_hab__i1_cost, -> slice_k2_hab__i1_fail)
+ [Jam its sensors and talk it off #hint:Electronics / Diplomat]
    -> roll("Electronics,Diplomat", 8, "", -> slice_k2_hab__i2_clean, -> slice_k2_hab__i2_cost, -> slice_k2_hab__i2_fail)
=== slice_k2_hab__i0_clean ===
Your pilot lays the ship down the lane straight at the cutter’s nose and does not turn. The cutter does. It slides off the approach until it is a shape among the far antennae.
“Logged,” the harbourmaster says. “The council pays for a clear arm in stores: fifteen hundred’s worth. I was told not to haggle.”
~ temp before_credits = res("Credits")
~ add("Credits", 1500)
~ note("gain", "Scheduled: Credits +1,500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Council-voted hab stores, for a clear docking arm, booked to your ship at their value.")
-> slice_k2_hab__arrival_clean
=== slice_k2_hab__i0_cost ===
The cutter breaks late. Your pilot holds the line a breath too long, and your ship’s flank takes the end of the docking arm on the way past. Plating buckles. The arm bends with it.
The harbourmaster reads the damage off her board without comment, then names the price. “Plating from our stores, a thousand. The council will want it in writing. The arm will still take you, at a slant.”
~ temp before_credits = res("Credits")
~ add("Credits", -1000)
~ note("cost", "Scheduled: Credits -1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Hull plating from the hab’s stores, after the docking arm took your flank.")
-> slice_k2_hab__arrival_cost
=== slice_k2_hab__i0_fail ===
The cutter turns tighter than your pilot judged and is on the docking arm before your ship can close. Its lock seals to the hab’s.
The harbourmaster does not raise her voice. “They are at my outer lock. There is a service berth on the far side of the drum, off the traffic counter. Five hundred for the berth hands to bring you in. Come quickly.”
~ temp before_credits = res("Credits")
~ add("Credits", -500)
~ note("cost", "Scheduled: Credits -500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". The hab’s berth hands bring your ship in by the service berth.")
-> slice_k2_hab__arrival_fail
=== slice_k2_hab__i1_clean ===
Your gunner puts two shots across the cutter’s bow and a third close enough to mean it. The cutter turns off the approach and runs for the lane.
On the hab channel the harbourmaster enters your ship into the log by name, aloud, for her watch to hear. Anyone listening on the lane hears it too. Shots carry further than a hab’s antennae, and someone out there now knows which ship fired them.
~ temp before_renown = res("Renown")
~ temp before_pursuit = res("Pursuit")
~ add("Renown", 1)
~ add("Pursuit", 1)
~ note("cost", "Scheduled: Renown +1, Pursuit +1. Applied: " + "Renown " + (res("Renown") - before_renown) + "; " + "Pursuit " + (res("Pursuit") - before_pursuit) + ". The hab logs your ship by name; the shots were heard down the lane.")
-> slice_k2_hab__arrival_clean
=== slice_k2_hab__i1_cost ===
The exchange is short and untidy. The cutter breaks off under fire, but a round from one side or the other takes the end of the docking arm, and the clamp there goes dark.
The harbourmaster logs it in a voice gone very careful. “Fifteen hundred to make that arm hold a ship again. The council cannot carry it this cycle, Captain.” Down the lane, the shots are on every open receiver.
~ temp before_credits = res("Credits")
~ temp before_pursuit = res("Pursuit")
~ add("Credits", -1500)
~ add("Pursuit", 1)
~ note("cost", "Scheduled: Credits -1,500, Pursuit +1. Applied: " + "Credits " + (res("Credits") - before_credits) + "; " + "Pursuit " + (res("Pursuit") - before_pursuit) + ". You pay to repair the docking arm; the shots were heard down the lane.")
-> slice_k2_hab__arrival_cost
=== slice_k2_hab__i1_fail ===
Your gunner’s fire goes wide where it matters. The cutter takes the hits it can afford and docks anyway, grapples biting into the arm.
“They are in my outer lock,” the harbourmaster says. “I will walk you round to the service berth myself, by the board. Five hundred for the berth hands, and I am sorry to ask it.” Behind her voice, an old pump keeps up its tired sound. The shots have gone out on the lane for anyone to log.
~ temp before_credits = res("Credits")
~ temp before_pursuit = res("Pursuit")
~ add("Credits", -500)
~ add("Pursuit", 1)
~ note("cost", "Scheduled: Credits -500, Pursuit +1. Applied: " + "Credits " + (res("Credits") - before_credits) + "; " + "Pursuit " + (res("Pursuit") - before_pursuit) + ". The hab’s berth hands bring you in; the shots were heard down the lane.")
-> slice_k2_hab__arrival_fail
=== slice_k2_hab__i2_clean ===
Your sensors pour noise across the cutter’s, and on the open channel your crew offers it the lane outward and no questions after. A long pause. Then the cutter turns from the arm and takes the offer.
The harbourmaster heard every word. “That cost the hab no round and no sealant,” she says. “The council pays for that kind of work. A thousand, in stores.”
~ temp before_credits = res("Credits")
~ add("Credits", 1000)
~ note("gain", "Scheduled: Credits +1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Council-voted hab stores, for a quiet approach, booked to your ship at their value.")
-> slice_k2_hab__arrival_clean
=== slice_k2_hab__i2_cost ===
Blind and offered a way out, the cutter takes the bargain, but it backs off the docking arm with its grapples still set. The end clamp tears away with it.
The harbourmaster logs the clamp at five hundred and bills it to your ship. “And the council will ask me,” she adds, “why a raider was promised anything on an open channel. The whole hab heard your crew promise it.”
~ temp before_credits = res("Credits")
~ add("Credits", -500)
~ note("cost", "Scheduled: Credits -500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". You pay for the docking arm’s torn clamp.")
-> slice_k2_hab__arrival_cost
=== slice_k2_hab__i2_fail ===
Your crew offers stores to leave, and the hab sets a crate of sealant out on the arm to make the offer real. The cutter takes the crate. Then it docks.
“Fifteen hundred,” the harbourmaster says. “Those were our stores, promised on your crew’s word. The council will want them back in money.” A pause. “Their crew is in my outer lock. Come in by the service berth.”
~ temp before_credits = res("Credits")
~ add("Credits", -1500)
~ note("cost", "Scheduled: Credits -1,500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". You repay the hab stores promised away on your crew’s word.")
-> slice_k2_hab__arrival_fail
=== slice_k2_hab__arrival_clean ===
The lanes are still unsealed, and when your crew reaches the traffic counter the harbourmaster already has her hand beside the switch. # bg:hab
-> slice_k2_hab__rescue
=== slice_k2_hab__arrival_cost ===
The docking arm holds your ship at a slant, and your crew comes aboard over its bent end. # bg:hab
-> slice_k2_hab__rescue
=== slice_k2_hab__arrival_fail ===
The cutter’s crew is already inside the outer lock, and somewhere past the counter a hatch is being tried. # bg:hab
-> slice_k2_hab__rescue
=== slice_k2_hab__rescue ===
Warm dust and old solder. Under the low hab lights the traffic counter holds the weapons log, open, and a ledger older than the clerk behind it. New tape covers an indicator on the harbourmaster’s board.
“The seals will not hold for both. I can seal the lanes one by one and ferry from them, or the core comes out with you: ledger and manifest. Not both properly. The council voted you stores and decks. It did not vote which.”
She puts her hand on the switch and throws it, the way you would close a door you meant to stay shut. The hum from the covered output stops. On her board, the manifest core shows a header and six entries waiting.
-> slice_k2_hab__rescue_menu
=== slice_k2_hab__rescue_menu ===
+ [Seal the lanes and ferry the residents out #hint:Leadership / Pilot]
    -> roll("Leadership,Pilot", 8, "", -> slice_k2_hab__r0_clean, -> slice_k2_hab__r0_cost, -> slice_k2_hab__r0_fail)
+ [Pull the ledger and manifest core #hint:Electronics / Mechanic]
    -> roll("Electronics,Mechanic", 8, "", -> slice_k2_hab__r1_clean, -> slice_k2_hab__r1_cost, -> slice_k2_hab__r1_fail)
+ [Split the crew and do both badly #hint:Tactics / Persuade]
    -> roll("Tactics,Persuade", 8, "", -> slice_k2_hab__r2_clean, -> slice_k2_hab__r2_cost, -> slice_k2_hab__r2_fail)
=== slice_k2_hab__r0_clean ===
~ k2_people_first = true
~ k2_records_saved = false
Your crew works the lanes one at a time. The harbourmaster calls each from the counter; a voice answers that the lane is clear; a seal closes behind it; the lock cycles, and cycles again. The residents never pass the counter.
When the last lane is shut she writes your ship into the ledger by name, under eleven clean years, and reads it out for the watch. The core went dark while your crew worked. Only its header reached the counter.
~ temp before_renown = res("Renown")
~ add("Renown", 1)
~ note("gain", "Scheduled: Renown +1. Applied: " + "Renown " + (res("Renown") - before_renown) + ". The harbourmaster writes your ship into the hab’s ledger.")
-> slice_k2_hab__evidence
=== slice_k2_hab__r0_cost ===
~ k2_people_first = true
~ k2_records_saved = false
The ferry runs, but it runs on the hab’s stores: sealant, spare gaskets, air bottled for a later week. The harbourmaster counts them out against the council’s vote and bills the remainder to your ship, a thousand.
A voice at the counter reports the lower lane clear. The lock cycles. The core has closed by the time anyone can reach it; a clerk tears off its header and hands it across without a word.
~ temp before_credits = res("Credits")
~ add("Credits", -1000)
~ note("cost", "Scheduled: Credits -1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". The ferry burned hab stores the council had not voted to spend.")
-> slice_k2_hab__evidence
=== slice_k2_hab__r0_fail ===
~ k2_people_first = true
~ k2_records_saved = false
The lane your crew tries to seal will not hold. Its seal reads good, then not, then good again, and the harbourmaster stops trusting it before anyone else does.
“The docking arm,” she says. “We ferry from there.” She bills your ship five hundred for the second run and is already calling the lanes toward it. The residents have a route. The core shuts while she talks; its header is all the counter keeps.
~ temp before_credits = res("Credits")
~ add("Credits", -500)
~ note("cost", "Scheduled: Credits -500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". A second ferry run, from the docking arm.")
-> slice_k2_hab__evidence
=== slice_k2_hab__r1_clean ===
~ k2_people_first = false
~ k2_records_saved = true
Your engineer opens the core housing under the counter and brings the ledger and manifest out whole, a moment before the connection fails.
The harbourmaster signs fifteen hundred in stores over to your ship. “The council voted that the hab’s record should outlive the hab,” she says, her palm flat on the ledger. Behind the sealed lanes, the residents wait on her ferry, and on her alone.
~ temp before_credits = res("Credits")
~ add("Credits", 1500)
~ note("gain", "Scheduled: Credits +1,500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Council-voted hab stores, for carrying the record out, booked to your ship at their value.")
-> slice_k2_hab__evidence
=== slice_k2_hab__r1_cost ===
~ k2_people_first = false
~ k2_records_saved = true
The core comes out complete, but the failing connection burns through your engineer’s recovery rig doing it. Smoke, then the smell of solder over the dust.
A replacement rig from council stores is fifteen hundred, and the harbourmaster enters it against your ship before she turns back to her board. The residents are still behind the lanes. The copy in your crew’s hands is whole.
~ temp before_credits = res("Credits")
~ add("Credits", -1500)
~ note("cost", "Scheduled: Credits -1,500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". A recovery rig from council stores, to replace the one the core burned out.")
-> slice_k2_hab__evidence
=== slice_k2_hab__r1_fail ===
~ k2_people_first = false
~ k2_records_saved = false
The connection closes under your engineer’s hands. The core goes dark and stays dark.
A clerk passes over what the counter kept: the header and nothing under it. The harbourmaster bills your ship five hundred for the burned recovery gear and takes the ferry back into her own hands. Behind her the lanes start closing, one after another, without your crew.
~ temp before_credits = res("Credits")
~ add("Credits", -500)
~ note("cost", "Scheduled: Credits -500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Recovery gear burned out on a failed pull.")
-> slice_k2_hab__evidence
=== slice_k2_hab__r2_clean ===
~ k2_people_first = false
~ k2_records_saved = true
Half your crew pulls the core; half keeps a single lane moving. The manifest comes out complete. The lane clears, and the one beside it does not.
The harbourmaster signs a thousand in stores over for the record and writes the unfinished lanes under it in the same hand. “The council will want both entries,” she says. “What was carried and what was not.”
~ temp before_credits = res("Credits")
~ add("Credits", 1000)
~ note("gain", "Scheduled: Credits +1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Council-voted hab stores, for the record, booked to your ship at their value; the ferry is left unfinished.")
-> slice_k2_hab__evidence
=== slice_k2_hab__r2_cost ===
~ k2_people_first = false
~ k2_records_saved = false
Your crew divides and neither half is enough. The core copy stops partway. The lane stalls with its lock half cycled.
The harbourmaster takes the next transfer through the docking arm herself and bills your ship a thousand for stores spent twice on the same hour. A clerk hands across the manifest header. Under it, nothing came through.
~ temp before_credits = res("Credits")
~ add("Credits", -1000)
~ note("cost", "Scheduled: Credits -1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Hab stores spent on two half-finished jobs.")
-> slice_k2_hab__evidence
=== slice_k2_hab__r2_fail ===
~ k2_people_first = false
~ k2_records_saved = false
Neither connection holds long enough. The core goes dark mid-copy; the lane your crew opened has to be sealed again, empty.
The harbourmaster bills fifteen hundred for the gear and stores consumed, and sends the next ferry through the docking arm on her own watch. Her clerk gives your crew the header the counter kept. The residents remain behind the lanes, and the harbourmaster is already calling them by name.
~ temp before_credits = res("Credits")
~ add("Credits", -1500)
~ note("cost", "Scheduled: Credits -1,500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Gear and hab stores consumed with neither job done.")
-> slice_k2_hab__evidence
=== slice_k2_hab__evidence ===
{ k2_records_saved:
Manifest copy:
NAREL
VOSUM
ELTAR
MEVAR
OSKAV
UTREL — no match on file
- else:
Manifest fragment: header retained, six entries listed, none recovered.
}
The channel from the traffic counter closes on the harbourmaster reading the next lane from her log. # summary
-> scene_end
