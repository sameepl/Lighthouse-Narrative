VAR k5_request_kept = false
=== slice_k5_asking_scene ===
The console shows the request Ariadne holds. Beyond the viewport, nothing moves. The deck hums for a breath, and then Ariadne’s voice comes through the grilles.

“This is the request you made to me. What the removal covers, I am not able to say. That is not a gap in what I hold, and I would rather you knew which kind it is.” # bg:pawn
Request on record: remove memories, to protect the others.
Recovered folder: second removal, signed H.M.
{ k2_records_saved:
Manifest held: six bare identifiers, one marked no match on file.
- else:
Manifest fragment held: header retained; six identifiers, entries missing.
}
{ k2_people_first:
Hab registry: residents given priority in the ferry attempt.
}
{ k3_published:
Registry filing: a chart note of the position was published.
}
One more line sits below the rest, in the same flat registry type: an earlier image of her, held elsewhere.
“That line is mine,” Ariadne says. “What happens to it is my call. It is not part of what I am asking.”
{ pursuit_full():
The ship is running dark. Whoever has been following has closed in, and the console works on a narrow margin now. Both acts on it are still open.
- else:
The ship is running quiet, and there is still margin on the console for either act.
}
A crew member opens the recovered folder in a separate pane, then steps away. The deck plates, quieter since the yard, barely mark the steps.
The deck hums again. “I would like to know whether your request still stands,” Ariadne says. “That is the line you can change. The recovered folder will stay as it is.” The console offers two acts, and waits.
-> slice_k5_asking__menu
=== slice_k5_asking__menu ===
+ [Keep the request on file, sealed #hint:Electronics / Mechanic]
    ~ k5_request_kept = true
    -> slice_k5_asking__keep_check
+ [Strike the request from the file #hint:Electronics / Recon]
    ~ k5_request_kept = false
    -> slice_k5_asking__withdraw_check
=== slice_k5_asking__keep_check ===
{ pursuit_full():
    -> roll("Electronics,Mechanic", 9, "", -> slice_k5_asking__keep_clean, -> slice_k5_asking__keep_cost, -> slice_k5_asking__keep_fail)
- else:
    -> roll("Electronics,Mechanic", 8, "", -> slice_k5_asking__keep_clean, -> slice_k5_asking__keep_cost, -> slice_k5_asking__keep_fail)
}
=== slice_k5_asking__withdraw_check ===
{ pursuit_full():
    -> roll("Electronics,Recon", 9, "", -> slice_k5_asking__withdraw_clean, -> slice_k5_asking__withdraw_cost, -> slice_k5_asking__withdraw_fail)
- else:
    -> roll("Electronics,Recon", 8, "", -> slice_k5_asking__withdraw_clean, -> slice_k5_asking__withdraw_cost, -> slice_k5_asking__withdraw_fail)
}
=== slice_k5_asking__keep_clean ===
{ pursuit_full():
The confirmation goes through on the first pass, with no margin left over.
- else:
The confirmation goes through on the first pass.
}
The console marks the request as kept, and the record closes behind a sealed line. The reserve held against the filing comes back: a thousand credits to the ship’s account. “Kept and sealed,” Ariadne says. “I will go on holding it.” The hum, once. “I notice that I am relieved. I am not certain I am entitled to be.”
~ temp before_credits = res("Credits")
~ add("Credits", 1000)
~ note("gain", "Scheduled: Credits +1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". The filing reserve comes back; a record is kept and a sealed line stays shut.")
-> slice_k5_asking__ending
=== slice_k5_asking__keep_cost ===
{ pursuit_full():
The first confirmation fails against the narrow margin and has to be sent again, slower.
- else:
The first confirmation comes back refused for a missing field and has to be sent again.
}
The second pass holds. The request stays on file and sealed, and five hundred credits go from the ship’s account to cover the refiling. Ariadne reads the kept line back once, word for word, and leaves the sealed one closed. “It is on record again,” she says. “I would have preferred it cost less than it did.”
~ temp before_credits = res("Credits")
~ add("Credits", -500)
~ note("cost", "Scheduled: Credits -500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". The refiling is billed; the record stays sealed.")
-> slice_k5_asking__ending
=== slice_k5_asking__keep_fail ===
{ pursuit_full():
The ship stays dark throughout, and the console has to work blind. The filing stalls, restarts, stalls again.
- else:
The console stalls halfway through the filing, and the restart takes most of a watch.
}
When it clears, the request is still on file and sealed, but every half-finished attempt has been billed: a thousand credits off the ship’s account, and the time with them. Ariadne enters the sealed line among what the ship carries now. “The request stands,” she says. “So does everything it was meant to keep shut. I cannot make that lighter.”
~ temp before_credits = res("Credits")
~ add("Credits", -1000)
~ note("cost", "Scheduled: Credits -1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Your crew carries a sealed line, a kept record and the time lost onward.")
-> slice_k5_asking__ending
=== slice_k5_asking__withdraw_clean ===
{ pursuit_full():
The strike clears on the first pass, before the margin closes.
- else:
The strike clears on the first pass, without a query.
}
The request goes grey, then goes. Where it stood, the file shows one struck entry. Beside it, the recovered folder is still open. The reserve held against it comes back: fifteen hundred credits to the ship’s account. “Withdrawn,” Ariadne says. “I held that request. I notice I am lighter without it, and I would like that recorded as a fact, not a verdict.”
~ temp before_credits = res("Credits")
~ add("Credits", 1500)
~ note("gain", "Scheduled: Credits +1,500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". The filing reserve comes back; a record is struck.")
-> slice_k5_asking__ending
=== slice_k5_asking__withdraw_cost ===
{ pursuit_full():
The strike is refused twice on the narrow margin before it clears.
- else:
The strike is refused once, for want of a second confirmation, before it clears.
}
A thousand credits go from the ship’s account to cover the work. The request is struck, and the line it held stays empty. Ariadne lets the silence run a moment longer than she usually does. “Striking it spends some of the trust it was built on,” she says. “I would rather say so than leave it unsaid.”
~ temp before_credits = res("Credits")
~ add("Credits", -1000)
~ note("cost", "Scheduled: Credits -1,000. Applied: " + "Credits " + (res("Credits") - before_credits) + ". The extra confirmations are billed; a record is struck, and some trust with it.")
-> slice_k5_asking__ending
=== slice_k5_asking__withdraw_fail ===
{ pursuit_full():
Running dark, the console loses the entry mid-strike and has to rebuild it by hand, field by field.
- else:
The console loses its place mid-strike and has to rebuild the entry by hand.
}
It takes the rest of the watch. The request is struck in the end, but the file shows the failed strikes first, and five hundred credits are billed for the attempts. Ariadne reads the line as it now stands: struck, with the errors beneath it. “The request is withdrawn,” she says. “The record of how is not tidy. I am leaving it as it is.”
~ temp before_credits = res("Credits")
~ add("Credits", -500)
~ note("cost", "Scheduled: Credits -500. Applied: " + "Credits " + (res("Credits") - before_credits) + ". Your crew carries a struck record, the time lost and the trust it cost onward.")
-> slice_k5_asking__ending
=== slice_k5_asking__ending ===
{ k5_request_kept:
    -> slice_k5_asking__end_closed
- else:
    -> slice_k5_asking__end_open
}
=== slice_k5_asking__end_closed ===
The file closes on the kept request. The viewport shows the same dark it showed before. Under the sealed line, the registry line about the earlier image sits where it was; that one is still hers. # bg:end_closed # summary
-> scene_end
=== slice_k5_asking__end_open ===
The file stays open on an empty line. The viewport shows the same dark it showed before. Under it, the registry line about the earlier image has not moved; what she does with it is hers. # bg:end_open # summary
-> scene_end
