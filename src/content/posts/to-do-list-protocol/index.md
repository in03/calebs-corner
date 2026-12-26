---
title: "Proposing a Novel and Deranged To-Do List Protocol"
description: "What if every text you sent your mate was a chore on a shared to-do list?"
date: 2025-01-15
updated: 2026-12-26
kind: essay
---

To-do list apps have had a pretty cushy run. Half of them only exist to show off someone's blazing fast JavaScript framework. *Add a task! Drag it about! Tick it off! How good's that?* Yeah, nah. The other half want a squiz at your whole photo library.

So what if we put one to work? What if you could text your mate by chucking a chore on a shared to-do list, and he ticked it off once he'd read it?

I reckon you'd call it **TLP**, the To-Do List Protocol. It'd be TCP, the thing that gets data across the internet in one piece, only heaps slower and for no good reason. If [carrier pigeons](https://www.rfc-editor.org/rfc/rfc1149) can have their own standard, so can the groceries.

That's it having a crack up there, on [TodoMVC](https://todomvc.com), the to-do list half the developers on earth have built at least once. I bolted on notes, tags and priorities. Poor thing's only ever had to remember milk.

## How it'd go down

1. **Say g'day.** Chuck a chore on the list tagged `SYN`. Your mate ticks it and adds one back, tagged `SYN` and `ACK`. You tick his. That's a handshake. Nobody's said anything yet.
2. **Spit it out.** Packet number goes in the title, message goes in the notes. A real TCP packet carries about 1,460 bytes, so "Lunch?" fits with room for a slab. Got more to say than that? Split it over a few chores.
3. **Tick it off.** Ticked means "got it, cheers". If it's still sitting there after a bit, write it out again. That's not nagging, that's reliability.
4. **Hooroo.** You each send a `FIN`, and everyone buggers off home.

## The spec

Every bit of a TCP packet has a perfectly good home on a to-do list. More or less.

| TCP packet field | On the to-do list | How it'd work |
| --- | --- | --- |
| Source port | Who added it | Whoever's pestering you |
| Destination port | Who it's assigned to | The poor bugger who has to tick it |
| Sequence number | Title and due date | "Packet 3", due Thursday. Keeps 'em in order |
| Acknowledgment number | Dependencies | Can't start this one till that one's done |
| Flags: SYN and FIN | Tags | G'day and hooroo |
| Flag: ACK | The tick | Got it, cheers |
| Flag: URG | High priority | Priority, for priority. Took me ages, that one |
| Flag: PSH | Also high priority | Only so many ways to be pushy |
| Flag: RST | Reassign it | Yeah nah, give it to Gary |
| Window size | The list itself | How much you can cop at once |
| Checksum | Last item on the checklist | Have a proper squiz before you tick it |
| Options | Top of the notes | The fine print |
| Payload | The rest of the notes | The bit you actually wanted to say |
| ~~Data offset, reserved, padding~~ | ~~Nothing~~ | Couldn't be stuffed |

And "Buy milk"? Corrupt packet. Ignore it.

## What about group chats?

Easy. Don't assign the chore to anyone, and the whole list gets it. Then it's first in, best dressed: whoever ticks it has acknowledged it for the lot of you. A bit of healthy competition in an otherwise very cooperative standard.

## What about security?

Encrypt the notes. If the big fellas are gonna harvest our data, let's make 'em work for it.

Your internet provider wouldn't have a clue what you're up to, either. They'd just reckon you were bloody organised.

## What if you actually used it?

Most to-do apps limit how often you can add things, which is fair enough, because of people like me. Say yours let you make one change every 30 seconds. Ticking counts, so every chore's a full minute.

- Asking your mate to lunch and getting knocked back: **6 minutes**
- Loading a 2 MB web page: **about 23 hours**, and that's if nobody stops for smoko

## Fair questions

**This is dumb.**

True.

**Should I build it?**

Your to-do app would kick you, ban you or send you a nasty email. Go for your life.

**Will you build it?**

Can't mate, heaps on.
