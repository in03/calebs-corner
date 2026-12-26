---
title: "Proposing a Novel and Deranged To-Do List Protocol"
description: "What if every text you sent was a chore on a shared to-do list?"
date: 2025-01-15
updated: 2026-12-27
kind: essay
---

For years, to-do list apps have been little more than demos for someone's blazing fast JavaScript framework. *Add some tasks! Drag them around! Tick them off! See?* Yuck.

But imagine if one could carry messages. I'd add a chore to a list we share, and you'd tick it off once you'd read it. We'd never talk to each other any other way.

I'd call it **TLP**, the To-Do List Protocol. It'd be an embarrassingly slow, completely unnecessary remake of TCP, the thing that gets data across the internet in one piece. Carrier pigeons have [their own standard](https://www.rfc-editor.org/rfc/rfc1149) for this. Why not chores?

The demo up there runs on [TodoMVC](https://todomvc.com), the to-do list developers have been rebuilding in every framework for over a decade. I had to add notes, tags and priorities. Until now it only ever had to remember milk.

## How it'd work

1. **Say hello.** One end adds a chore tagged `SYN`. The other ticks it and adds one back, tagged `SYN` and `ACK`. The first end ticks that. This is called a handshake. Nobody has said anything yet.
2. **Send the message.** The packet number goes in the title and the message goes in the notes. A real TCP packet usually carries about 1,460 bytes, so "Lunch?" fits with room to spare. Anything longer gets split over a few chores.
3. **Tick it off.** A ticked chore means "got it". If nobody ticks it, write it out again. That's not nagging, that's reliability.
4. **Say goodbye.** Each end adds one last chore, tagged `FIN`. Now you can hang up.

## The spec

Every part of a TCP packet has a perfectly good home on a to-do list. More or less.

| TCP packet field | On the to-do list | Why |
| --- | --- | --- |
| Source port | Task owner | Whoever started it |
| Destination port | Assigned to | Whoever has to deal with it |
| Sequence number | Title and due date | "Packet 3", due Thursday. Keeps things in order |
| Acknowledgment number | Dependencies | You can't start this one until that one's done |
| Flags: SYN and FIN | Tags | Hello and goodbye |
| Flag: ACK | The tick | Got it |
| Flag: URG | High priority | Priority, for priority. That one took me ages |
| Flag: PSH | Also high priority | There are only so many ways to be pushy |
| Flag: RST | Reassign the task | It's someone else's problem now |
| Window size | The list itself | How much you can take on at once |
| Checksum | Last item on the checklist | Check it before you tick it |
| Options | Top of the notes | The fine print |
| Payload | The rest of the notes | The bit you actually wanted to say |
| ~~Data offset, reserved, padding~~ | ~~Nothing~~ | Nobody will notice |

And "Buy milk"? Corrupt packet. Ignore it.

Apple Reminders already has nearly all of this: shared lists, notes, tags, due dates, priorities. It's practically asking for it.

## What about group chats?

Don't assign the chore to anyone, and everyone on the list gets it. Whoever ticks it first has acknowledged it for the whole group. It's an exciting little competition in an otherwise very cooperative standard.

## What about privacy?

Encrypt the notes. If they're going to harvest our data, let's make them work for it.

Your internet provider would have no idea what you're up to, either. They'd just think you were very organised.

## What if you actually used it?

Most to-do apps limit how often you can change things, which is fair enough, because of people like me. Say you ran it on Google Tasks, which allows [50,000 requests a day](https://developers.google.com/workspace/tasks/limits). A chore takes two, one to add it and one to tick it. Spread over the day, that's a chore every 3.5 seconds.

- Asking a friend to lunch and getting turned down: **21 seconds**
- Loading a 2 MB web page: **about 80 minutes**
- Downloading a 3 GB movie: **nearly 3 months**, and two million chores

That's slower than a modem from 1984. But could a modem remind you to buy milk?

## Frequently asked questions

**This is dumb.**

True.

**Should I build it?**

You'd get kicked, banned or sent a nasty email. So, up to you.

**Will you build it?**

Can't, so much to do.
