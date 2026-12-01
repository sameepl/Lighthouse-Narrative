VAR k3_published = false
=== slice_k3_lane_scene ===
The survey tender holds station short of Fenrir Gap and sends its chart across. It runs as far as the calibration buoy and stops. Past the buoy, the tender’s log holds only interference surges, each stamped to the minute. # bg:dark_lane
“Passive in, passive out,” the tender’s lead says over the channel. “You run my bearing to the buoy. Past it the grid is blank, and blank is what you’re contracted for. Readings in writing. I sign for them.”
Your navigator logs every fix twice, because past the buoy the instruments stop agreeing with each other. One file on the buoy agrees with nothing at all: a sealed folder the tender has no record of filing. It opens on the display. Its header reads:
Segment ______ (no chart)
Second removal. Signed: H.M.
“That isn’t ours,” the lead says. “We don’t print what we haven’t charted.”
Behind the folder, filed on its own, sits a scrap of crew note. One line, and no name under it, only a roster title.
<i>Bearing heard. Could be wrong.</i> A hand.
“I want the position,” the lead says. “Not your folder. File a chart note with the registry desk and any crew can run this grid after you, with your ship’s name on the filing and mine under it.

Or close the survey sealed, and the copy stays aboard with you. Or take the folder, go out on my return bearing, and I log the grid unfinished. Your call. I’m on shift hours.”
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
The second filing is stamped. The position is public now, your ship’s name beside it and the tender’s reference under that. The folder and the scrap stay with your crew. The bill goes on the account.
~ temp before_credits = res("Credits")
~ temp before_pursuit = res("Pursuit")
~ add("Credits", -500)
~ add("Pursuit", 1)
~ note("cost", "Scheduled: Credits -500, Pursuit +1. Applied: " + "Credits " + (res("Credits") - before_credits) + "; " + "Pursuit " + (res("Pursuit") - before_pursuit) + ". Your crew is charged by the tender; the filing exposes your ship.")
-> slice_k3_lane__after
=== slice_k3_lane__a0_fail ===
~ k3_published = false
The registry desk rejects the chart note as incomplete. The rejection is stamped and dated, and it carries your ship’s name. A refused filing sits on the board as plainly as an accepted one.
“Your fixes drift past the buoy,” the lead says. “Take a fresh one off the next buoy and file again. I’m billing the wasted shift. Five hundred.”
No position goes public. The folder and the scrap stay aboard, and the attempt stays on record.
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
The survey will not close. Each fix past the buoy argues with the last, and your navigator logs the disagreement rather than choose a side.
“Can’t sign that,” the lead says. “Run it again from the calibration buoy when the surges settle. The shift you used is a thousand. That’s on the form already.”
There is no private chart and no payment coming. The folder and the scrap stay aboard, separate from the unfinished survey, and the buoy is still there for a second attempt.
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
The folder and the scrap come out with your crew. No chart note reaches the registry desk. What leaves Fenrir Gap is the folder, a bill, and a survey nobody finished.
~ temp before_credits = res("Credits")
~ add("Credits", -1000)
~ note("cost", "Scheduled: Credits -1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Your crew is charged by the tender for the recovery support.")
-> slice_k3_lane__after
=== slice_k3_lane__a2_fail ===
~ k3_published = false
The first return bearing does not hold. Your pilot breaks off before the instruments can disagree any further, and the tender’s lead reads out a second route, back through the calibration buoy.
“Slower, but it’s logged. I’m billing the support. Five hundred.”
The folder and the scrap stay aboard the whole way. The ship comes out late on the second bearing, with the chart unfinished and the recovery account unpaid.
~ temp before_credits = res("Credits")
~ add("Credits", -500)
~ note("cost", "Scheduled: Credits -500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Your crew is charged by the tender for the alternate departure.")
-> slice_k3_lane__after
=== slice_k3_lane__after ===
The tender’s lead closes the account for the shift and drops off the channel. Aboard, the folder and the scrap are filed apart, the designation in one place and the hand’s note in another. Neither says more than it did at the buoy. # summary
-> scene_end
