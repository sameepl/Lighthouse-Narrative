// @content {"id":"stub_scout_relay","location":"docs/canon/locations/shoal-east-relay.md","state_nouns":["queue","header","lane"]}
=== stub_scout_relay_scene ===
[STUB] Shoal East Relay is the last marker before the chart goes blank, and its dish points back the way your ship came. A hauler master waits here with a charter for whoever finds, in the relay's last messages, the lane a missing cargo hull took. His long jump is close. Guess wrong and the charter goes elsewhere. Worse, the hull's manifest line is redacted, and its message window shut before your ship arrived.
-> stub_scout_relay__menu

=== stub_scout_relay__menu ===
+ [\[STUB\] Read the relay's whole message queue #hint:\[STUB\] Electronics / Recon]
    -> roll("Electronics,Recon", 8, "", -> stub_scout_relay__a1_clean, -> stub_scout_relay__a1_cost, -> stub_scout_relay__a1_fail)
+ [\[STUB\] Ask the waiting master what he saw #hint:\[STUB\] Persuade / Diplomat]
    -> roll("Persuade,Diplomat", 8, "", -> stub_scout_relay__a2_clean, -> stub_scout_relay__a2_cost, -> stub_scout_relay__a2_fail)
+ [\[STUB\] Plot the hull's likely lane from its burn #hint:\[STUB\] Astrogation / Pilot]
    -> roll("Astrogation,Pilot", 8, "", -> stub_scout_relay__a3_clean, -> stub_scout_relay__a3_cost, -> stub_scout_relay__a3_fail)

=== stub_scout_relay__a1_clean ===
[STUB] Messages arrive in thin careful bursts, and every one is sorted by its sender's desk header until the order holds. The last stamp before the redaction names the lane the hull took. The master checks the power gauge twice, then believes it. Two thousand credits cross to your crew. Within the hour his hauler unclamps and turns its nose down that lane, and his charter names your ship.
~ add("Credits", 2000)
~ note("gain", "[STUB] Credits +2,000: the hauler master pays your crew for the lane read from the stamped headers")
-> stub_scout_relay__after

=== stub_scout_relay__a1_cost ===
[STUB] The relay runs on a battery nobody would trust, and halfway down the queue its gauge needle drops to the stop. One last header is still on the screen, stamped and readable, naming the hull's lane. Then the screen goes dark. From his hauler's stores the master brings a spare cell and slots it in himself, for five hundred credits of your crew's money. The old cell goes in his scrap bin.
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500: your crew pays the hauler master for a replacement cell when the relay's battery dies")
-> stub_scout_relay__after

=== stub_scout_relay__a1_fail ===
[STUB] Too few messages survive in the queue to set an order. One timestamp holds up. Counting the idle hours twice, the master writes a chit for the hours his hauler has sat idle, and your crew settles it at five hundred credits. He copies the timestamp onto the back. “Lay that against my burn chart,” he says. “One hour can rule out most lanes.”
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500: your crew pays the hauler master for the hours lost on a thin queue")
-> stub_scout_relay__after

=== stub_scout_relay__a2_clean ===
[STUB] Standing by a relay no bigger than a small boat, the master sorts what he saw from what other ships claimed. He will not repeat a rumour. What he saw himself was the hull turning onto one lane, and he names it. Before your ship leaves, he queues a line to every master he trades with. It says this crew listens before it guesses.
~ add("Renown", 1)
~ note("gain", "[STUB] Renown +1: the hauler master tells other masters your crew listens before it guesses")
-> stub_scout_relay__after

=== stub_scout_relay__a2_cost ===
[STUB] He sets an unsigned rumour aside and opens his own log instead. One page shows the hull's departure time with a lane pencilled beside it. That page is worth a thousand credits to him, and he says so plainly. The money changes hands. He tears the page out along the binding and passes it across, and the redacted line stops mattering.
~ add("Credits", -1000)
~ note("cost", "[STUB] Credits -1,000: the hauler master charges your crew a fee for the page from his log")
-> stub_scout_relay__after

=== stub_scout_relay__a2_fail ===
[STUB] Pressed for a guess, he shakes his head. He will not repeat a rumour, and he saw nothing himself. For the wasted wait he takes five hundred credits from your crew. The charter goes back inside his jacket, unsigned. On the relay screen, the queue still holds desk headers that would show who sent what, and when, if someone reads them in order.
~ add("Credits", -500)
~ note("cost", "[STUB] Credits -500: your crew pays the hauler master for the wasted wait")
-> stub_scout_relay__after

=== stub_scout_relay__a3_clean ===
[STUB] Worked forward from the hull's last burn, the plot bends toward a single lane. The master unrolls a burn chart of his own and lays the plot over it. Both lines meet. He pins the two sheets together, initials the corner and pays one thousand credits for the work. The pinned sheets go up on his bulkhead, next to the charter.
~ add("Credits", 1000)
~ note("gain", "[STUB] Credits +1,000: the hauler master pays your crew for a plot that matches his own chart")
-> stub_scout_relay__after

=== stub_scout_relay__a3_cost ===
[STUB] The burn fits two lanes. The last plotted point falls closer to one of them. Your ship makes a short jump down that lane and back again. At the far end the scope shows the hull's drive wake, faint but there. That round trip empties fifteen hundred credits of fuel from your tanks. Holding a burn chart of his own, the master only nods at the reading.
~ add("Credits", -1500)
~ note("cost", "[STUB] Credits -1,500: your crew burns a jump of fuel to check the plot for the hauler master")
-> stub_scout_relay__after

=== stub_scout_relay__a3_fail ===
[STUB] Down the plotted lane, the scope finds nothing: no wake, no beacon. Getting there and back burns a thousand credits of fuel. Your crew crosses that lane off the plot. Another way is left. The relay dish can send a query back to the sender's desk named in the hull's last header, and any answer would come home the same way.
~ add("Credits", -1000)
~ note("cost", "[STUB] Credits -1,000: your crew pays for fuel spent on the wrong lane while the hauler master waits")
-> stub_scout_relay__after

=== stub_scout_relay__after ===
[STUB] Your ship is at Shoal East Relay. The ledger card follows. # summary
-> scene_end
