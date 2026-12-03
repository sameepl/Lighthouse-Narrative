=== slice_k1_passenger_scene ===
The berth lights hum down the long cold bay. It is the thin hour, the dock lamps are on night setting, and the queue at the gate stands three deep. # bg:berths
The booking is a plain courier run: one passenger, no cargo, out to a relief hab on the lane. The passenger is a transfer clerk with a file case held flat against the chest, who has asked twice already whether the hab keeps a stamp of its own.
At the berth office, the writ clerk lays a creditor’s collection writ across the booking and smooths it flat.

“The writ stops the passage on line two. Leave the passenger in my custody and I’ll settle the booking with your ship. If you mean to carry them to the hab, show me why I should lift the hold.” The clerk looks past your crew to the queue. “Next.” Nobody in the queue moves.
The gate officer keeps one hand on the closed gate. The Compact is watching this gate. Beyond the gate, a fast unmarked hull crosses the berth, scans it once, and leaves. Nothing on the booking says why it came.
A crew member sets the ship’s register on the terminal to confirm the carrier. The screen takes it, holds a moment, and prints a line against one of the passes. It does not show whose.
Survey Service personnel authorisation, not revoked, one prior access.
The transfer clerk looks at the screen, then at your crew, and says nothing.
The writ clerk turns the booking so the gate officer can read it. The gate officer leaves the release unsigned and waits on your crew.
-> slice_k1_passenger__menu
=== slice_k1_passenger__menu ===
+ [Shelter them aboard until the writ lapses #hint:Electronics / Persuade]
    -> roll("Electronics,Persuade", 8, "", -> slice_k1_passenger__a0_clean, -> slice_k1_passenger__a0_cost, -> slice_k1_passenger__a0_fail)
+ [Hand them to the writ clerk #hint:Persuade / Diplomat]
    -> roll("Persuade,Diplomat", 8, "", -> slice_k1_passenger__a1_clean, -> slice_k1_passenger__a1_cost, -> slice_k1_passenger__a1_fail)
+ [Smuggle them out past the gate #hint:Pilot / Tactics; Pursuit +1 on any outcome]
    -> roll("Pilot,Tactics", 8, "", -> slice_k1_passenger__a2_clean, -> slice_k1_passenger__a2_cost, -> slice_k1_passenger__a2_fail)
=== slice_k1_passenger__a0_clean ===
A crew member works the terminal for a quiet minute, then turns it toward the writ clerk. The booking was entered and paid before the writ was lodged. The writ clerk reads it twice, stamps the gate copy and slides it back. “Objection against the vessel withdrawn. The writ stays on file.”
The gate officer’s hand comes off the gate. The transfer clerk goes up the gangway with the file case and asks, at the top, whether the hab will still stamp the file. Down at the desk the writ waits for the day they come back down.
~ temp before_strain = res("Strain")
~ add("Strain", -1)
~ note("gain", "Scheduled: Strain -1. Applied: " + "Strain " + (res("Strain") - before_strain) + ". The writ clerk withdraws the objection against your crew.")
-> slice_k1_passenger__after
=== slice_k1_passenger__a0_cost ===
The writ clerk will take a shelter entry, but not for nothing. “Holding a booking against a live writ. One thousand, line six.”
A crew member enters the payment while the gate officer watches the figure post against your ship’s account. The writ clerk stamps the payment copy first and the shelter entry second. The transfer clerk reads both stamps, nods once, and goes aboard. The writ stays on the desk until it lapses, and until then your crew has paid in advance for every hour the passenger spends aboard.
~ temp before_credits = res("Credits")
~ add("Credits", -1000)
~ note("cost", "Scheduled: Credits -1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Your crew is charged by the writ clerk for holding the booking.")
-> slice_k1_passenger__after
=== slice_k1_passenger__a0_fail ===
The terminal refuses the shelter entry and prints the refusal in full. The gate officer reads it and adds your ship to the Compact’s complaint log in a small, square hand.
“Fresh booking at the registry counter,” the officer tells the transfer clerk. “Relief hab on the lane. They will want the writ number.”
The transfer clerk takes the unsigned copy and goes, file case under one arm, without looking back at the terminal. Your crew’s name stays with the rejected entry. The next time it is heard at this gate, the complaint will be read first.
~ temp before_strain = res("Strain")
~ add("Strain", 1)
~ note("cost", "Scheduled: Strain +1. Applied: " + "Strain " + (res("Strain") - before_strain) + ". The gate officer files a complaint against your crew.")
-> slice_k1_passenger__after
=== slice_k1_passenger__a1_clean ===
A crew member checks the custody copy against the booking, line by line, before it crosses the desk. The writ clerk signs for the passenger on the creditor’s behalf. The clerk closes the booking and posts a settlement of fifteen hundred credits to your ship’s account.
The transfer clerk reads the custody stamp and finds it correct. “Thank you. It is properly done.” Then they follow the writ clerk through the gate with the file case.
The gate officer hands back your cleared copy. The payment is on it. The passenger is not.
~ temp before_credits = res("Credits")
~ add("Credits", 1500)
~ note("gain", "Scheduled: Credits +1,500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". The writ clerk pays your crew to settle the booking.")
-> slice_k1_passenger__after
=== slice_k1_passenger__a1_cost ===
The writ clerk signs for the passenger, then flags the booking: the handover came late and loosely, and the clerk writes down both. “Five hundred toward the booking, line nine. The rest is held in dispute.”
The transfer clerk waits for the stamp, gets it, and follows the creditor’s copy past the gate without a word. The gate officer attaches the dispute to your crew’s Compact record and initials it. Your crew keeps five hundred credits and a complaint that travels with the ship. The gangway is empty.
~ temp before_credits = res("Credits")
~ temp before_strain = res("Strain")
~ add("Credits", 500)
~ add("Strain", 1)
~ note("cost", "Scheduled: Credits +500, Strain +1. Applied: " + "Credits " + (res("Credits") - before_credits) + "; " + "Strain " + (res("Strain") - before_strain) + ". The writ clerk pays your crew; the gate officer records the dispute.")
-> slice_k1_passenger__after
=== slice_k1_passenger__a1_fail ===
The writ clerk reads your crew’s terms and pushes them back across the desk. “Not on the form. Aborted booking, five hundred, line eleven.” Knuckles tap twice on the desk frame, and the charge posts to your ship before the queue has shuffled forward.
The transfer clerk is sent to the gate officer’s desk for a custody review, the writ still in hand. At the desk they set the file case square on their lap and sit to wait their turn. Your crew holds the cancelled booking and nothing else.
~ temp before_credits = res("Credits")
~ add("Credits", -500)
~ note("cost", "Scheduled: Credits -500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". The writ clerk bills your crew for the aborted booking.")
-> slice_k1_passenger__after
=== slice_k1_passenger__a2_clean ===
Your pilot has the ship off the berth while the gate officer is still holding the writ up against the booking. The transfer clerk rides the whole leg with the file case on their knees and says nothing until the relief hab answers the hail.
Its receiving crew log the arrival, and log your ship by name for bringing the passenger through. Behind your ship, the gate shows a departure with no release, and the writ clerk keeps an empty gate copy. The fast hull scanned that berth once. It will know which ship left it.
~ temp before_renown = res("Renown")
~ temp before_pursuit = res("Pursuit")
~ add("Renown", 1)
~ add("Pursuit", 1)
~ note("cost", "Scheduled: Renown +1, Pursuit +1. Applied: " + "Renown " + (res("Renown") - before_renown) + "; " + "Pursuit " + (res("Pursuit") - before_pursuit) + ". The receiving crew credit your ship; the watched escape exposes it.")
-> slice_k1_passenger__after
=== slice_k1_passenger__a2_cost ===
The pilot clears the gate on a hard, visible burn, and the relief hab is not ready for an arrival nobody booked. Its receiving crew charge five hundred credits to open a pad early. The transfer clerk goes into their care with the booking still unsigned, apologising for the hour.
Behind your ship, the gate officer logs the departure against the writ, to the minute. The passenger is out. Your crew has paid for the pad, and the trail runs straight back to the berth.
~ temp before_credits = res("Credits")
~ temp before_pursuit = res("Pursuit")
~ add("Credits", -500)
~ add("Pursuit", 1)
~ note("cost", "Scheduled: Credits -500, Pursuit +1. Applied: " + "Credits " + (res("Credits") - before_credits) + "; " + "Pursuit " + (res("Pursuit") - before_pursuit) + ". Your crew is charged by the receiving crew; the gate officer logs the escape.")
-> slice_k1_passenger__after
=== slice_k1_passenger__a2_fail ===
The gate officer closes the departure before your pilot can clear it, then files a Compact complaint and reads each line aloud as it goes in. The ship sits at the gate with its intention on the record.
A crew member walks the transfer clerk to the registry counter for the relief hab’s next booking. The transfer clerk takes the rejected copy and joins the queue there. The gate log now holds your ship’s name beside a departure that never happened, for anyone watching the gate to read.
~ temp before_strain = res("Strain")
~ temp before_pursuit = res("Pursuit")
~ add("Strain", 1)
~ add("Pursuit", 1)
~ note("cost", "Scheduled: Strain +1, Pursuit +1. Applied: " + "Strain " + (res("Strain") - before_strain) + "; " + "Pursuit " + (res("Pursuit") - before_pursuit) + ". The gate officer records the complaint against your crew and exposed departure.")
-> slice_k1_passenger__after
=== slice_k1_passenger__after ===
The berth office closes its copy of the booking. A berth hand crossing the bay steps on the loose third plate, and it knocks. At the terminal the screen has gone back to the queue; the line printed against the pass sits in the log with everything else. # summary
-> scene_end
