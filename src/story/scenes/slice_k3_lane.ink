VAR k3_published = false
=== slice_k3_lane_scene ===
The survey tender holds station short of Fenrir Gap and sends its chart across. It runs as far as the calibration buoy and stops. Past the buoy, the tender’s log holds only interference surges, each stamped to the minute. A hiss sits on every band, comms and scan alike. # bg:dark_lane
“Passive in, passive out,” the tender’s lead says over the channel. “You run my bearing to the buoy. Past it the grid is blank, and blank is what you’re contracted for.”
Your navigator logs every fix twice: the instruments stop agreeing and the readouts flicker. One file on the buoy agrees with nothing at all: a sealed folder the tender has no record of filing. It opens on the display. Its header reads:
Segment ______ (no chart)
Second removal. Signed: H.M.
“That isn’t ours,” the lead says. “We don’t print what we haven’t charted.”
Behind the folder, filed on its own, sits a scrap of crew note. No name under it, only a roster title.
<i>Bearing heard. Could be wrong.</i> A hand.
“I want the position,” the lead says. “File a chart note with the registry desk and any crew can run this grid after you, your ship’s name on the filing and mine under it.

“Or seal the survey and keep the copy aboard. Or take the folder out on my return bearing, and I log the grid unfinished. I’m on shift hours.”
-> slice_k3_lane__menu
=== slice_k3_lane__menu ===
+ [Chart it and publish to the lane #hint:Astrogation / Electronics; Pursuit +1 on any outcome]
    -> roll("Astrogation,Electronics", 8, "", -> slice_k3_lane__a0_clean, -> slice_k3_lane__a0_cost, -> slice_k3_lane__a0_fail)
+ [Chart it and keep the record sealed #hint:Astrogation / Recon]
    -> roll("Astrogation,Recon", 8, "", -> slice_k3_lane__a1_clean, -> slice_k3_lane__a1_cost, -> slice_k3_lane__a1_fail)
+ [Take only the folder and leave #hint:Pilot / Tactics]
    -> roll("Pilot,Tactics", 8, "", -> slice_k3_lane__a2_clean, -> slice_k3_lane__a2_cost, -> slice_k3_lane__a2_fail)
=== slice_k3_lane__a0_clean ===
~ k3_published = true
The chart note goes to the registry desk as a position and nothing more: the segment’s bounds, the survey reference, the date. The desk stamps it inside the watch. The tender’s lead countersigns and enters your ship’s name on the credit line, as the contract says.
“There. Anyone with the fee can run it now,” the lead says. “Anyone with the fee can read who ran it first, too.”
The filing points to the tender, and the tender’s log points to you.
~ temp before_renown = res("Renown")
~ temp before_pursuit = res("Pursuit")
~ add("Renown", 1)
~ add("Pursuit", 1)
~ note("cost", "Scheduled: Renown +1, Pursuit +1. Applied: " + "Renown " + (res("Renown") - before_renown) + "; " + "Pursuit " + (res("Pursuit") - before_pursuit) + ". The tender credits your ship; the public position exposes it.")
-> slice_k3_lane__after
=== slice_k3_lane__a0_cost ===
~ k3_published = true
The registry desk sends the chart note back once: the bounds do not close. The tender’s lead runs a correction from the tender’s own readings and puts it in writing, with a line at the bottom for five hundred credits.
“Survey time isn’t free. Neither is my signature.”
The second filing is stamped. The position is public now, your ship’s name beside it and the tender’s reference under that. The bill goes on the account.
~ temp before_credits = res("Credits")
~ temp before_pursuit = res("Pursuit")
~ add("Credits", -500)
~ add("Pursuit", 1)
~ note("cost", "Scheduled: Credits -500, Pursuit +1. Applied: " + "Credits " + (res("Credits") - before_credits) + "; " + "Pursuit " + (res("Pursuit") - before_pursuit) + ". Your crew is charged by the tender; the filing exposes your ship.")
-> slice_k3_lane__after
=== slice_k3_lane__a0_fail ===
~ k3_published = false
The registry desk rejects the chart note as incomplete. The rejection is stamped and dated, and it carries your ship’s name. A refused filing sits on the board as plainly as an accepted one.
“Your fixes drift past the buoy,” the lead says, half of it lost under the hiss. “A fresh fix off the next buoy might hold on a later pass. I’m billing the wasted shift. Five hundred.”
No position goes public. The attempt stays on record.
~ temp before_credits = res("Credits")
~ temp before_pursuit = res("Pursuit")
~ add("Credits", -500)
~ add("Pursuit", 1)
~ note("cost", "Scheduled: Credits -500, Pursuit +1. Applied: " + "Credits " + (res("Credits") - before_credits) + "; " + "Pursuit " + (res("Pursuit") - before_pursuit) + ". The tender bills your crew; the attempted filing exposes it.")
-> slice_k3_lane__after
=== slice_k3_lane__a1_clean ===
~ k3_published = false
Your navigator closes the survey and seals it. One copy, aboard. Nothing goes to the registry desk. The lead reads the bounds off the channel twice and signs.
“Clean readings. That’s a thousand, as written.” A pause. “No folder on my form. I didn’t see one.”
The credits clear to the account. On the board, the segment is as uncharted as it was before your crew went in, for every crew that comes after.
~ temp before_credits = res("Credits")
~ add("Credits", 1000)
~ note("gain", "Scheduled: Credits +1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". The tender pays your crew for the sealed survey.")
-> slice_k3_lane__after
=== slice_k3_lane__a1_cost ===
~ k3_published = false
The sealed survey will not close until the tender’s lead checks the return bearing against the calibration buoy, line by line. The correction holds. It also arrives with a charge.
“Five hundred for the check. Cheaper than filing a position I’d have to retract.”
Your navigator files the corrected copy under seal, beside the folder, with the scrap kept apart. The chart is private and usable, and paid for out of your own account.
~ temp before_credits = res("Credits")
~ add("Credits", -500)
~ note("cost", "Scheduled: Credits -500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Your crew is charged by the tender for correcting the sealed survey.")
-> slice_k3_lane__after
=== slice_k3_lane__a1_fail ===
~ k3_published = false
The survey will not close. Each fix past the buoy argues with the last, and your navigator logs the disagreement rather than choose a side. The console runs cold, and the navigator works it in gloves.
“Can’t sign that,” the lead says. “The next survey will have to start at the calibration buoy, once the surges settle. The shift you used is a thousand.”
There is no private chart and no payment coming. The buoy stays on the board for the next survey.
~ temp before_credits = res("Credits")
~ add("Credits", -1000)
~ note("cost", "Scheduled: Credits -1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". The tender charges your crew for the unfinished survey.")
-> slice_k3_lane__after
=== slice_k3_lane__a2_clean ===
~ k3_published = false
Your pilot takes the ship out on the tender’s return bearing and does not spend a second pass on the chart. The buoy logs the file as cleared.
“Unlogged file on a calibration buoy is a fault on my grid,” the lead says. “You cleared it. Recovery rate is fifteen hundred.”
The credits clear to the account. Nothing reaches the registry desk, and the segment stays blank for whoever runs it next.
~ temp before_credits = res("Credits")
~ add("Credits", 1500)
~ note("gain", "Scheduled: Credits +1,500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". The tender pays your crew for the folder recovery.")
-> slice_k3_lane__after
=== slice_k3_lane__a2_cost ===
~ k3_published = false
Your pilot brings the ship out on the return bearing, but holding it there takes the tender’s station-keeping support for most of a shift, support the survey crew had booked for its own work.
“That was my crew’s shift,” the lead says. “A thousand. It’s in writing.”
No chart note reaches the registry desk. What leaves Fenrir Gap is the folder, a bill, and a survey nobody finished.
~ temp before_credits = res("Credits")
~ add("Credits", -1000)
~ note("cost", "Scheduled: Credits -1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Your crew is charged by the tender for the recovery support.")
-> slice_k3_lane__after
=== slice_k3_lane__a2_fail ===
~ k3_published = false
The first return bearing does not hold, and the heading readout flickers between two values. Your pilot breaks off before the instruments can disagree any further, and the tender’s lead reads out a second route, back through the calibration buoy.
“Slower, but it’s logged. I’m billing the support. Five hundred.”
The ship comes out late on the second bearing, with the chart unfinished and the recovery account unpaid.
~ temp before_credits = res("Credits")
~ add("Credits", -500)
~ note("cost", "Scheduled: Credits -500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Your crew is charged by the tender for the alternate departure.")
-> slice_k3_lane__after
=== slice_k3_lane__after ===
The tender’s lead closes the shift’s account and drops off the channel. The deck plates on the buoy side run cold. Aboard, the folder and the scrap are filed apart, the designation in one place and the hand’s note in another. # summary
-> scene_end
