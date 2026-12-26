---
title: "Here's a Novel Idea: To-Do List Protocol"
description: "What if every text you sent was a pile of chores on a shared to-do list?"
date: 2026-12-26
kind: essay
---

It's time to-do list apps were good for more than showing off your blazing fast JavaScript framework. *Add some tasks! Drag them around! Tick them off! See?* Yuck.

So imagine if one could carry messages. My end would add chores, your end would tick them off, and the two would never talk to each other any other way.

I'd call it **TLP**, the To-Do List Protocol. It'd be an embarrassingly slow, completely unnecessary remake of TCP, the thing that gets data across the internet in one piece. Carrier pigeons have [their own standard](https://www.rfc-editor.org/rfc/rfc1149) for this. Why not chores?

That's it acted out up there, on [TodoMVC](https://todomvc.com), the to-do list developers have been rebuilding in every framework for over a decade. I took out one word so it wouldn't steal your cursor. Otherwise it has no idea it's a telephone.

## The spec

Everything would be a chore. Every chore would mean something. Except the milk.

| On the list | What it'd mean | What TCP calls it |
| --- | --- | --- |
| Say hello | Anyone home? | SYN |
| Say hello back | Yep. Go on then. | SYN-ACK |
| Packet 1 of 2: "Lun" | Three letters of your message | Data |
| A tick | Got it | ACK |
| The same chore, again | You didn't tick it | Retransmission |
| Hang up | That's the lot | FIN |
| Buy milk | Buy milk | Not our problem |

And it'd go like this:

1. **Say hello.** One end adds a chore. The other adds one back and ticks the first. That's a handshake. (I skipped it up there. You're welcome.)
2. **Chop it up.** The message goes out three characters at a time, one chore each.
3. **Tick it off.** The more ticks come back, the more chores go out at once, up to four. Any more than that and it's just a Monday.
4. **Nag.** If nobody ticks a chore, write it out again. After eight goes, assume they've moved house.
5. **Hang up.** One last chore, and only once the whole message is in.

## What if it had features

- **Private messages.** Assign the chore to someone.
- **Group chats.** Share the list with more people. That's multicast.
- **Live monitoring.** Watch your packets arrive and get ticked off in real time. It's a to-do list. That's what it does.
- **Encryption.** Write the list in doctor's handwriting.

## What if you actually used it

Most to-do apps limit how often you can add things, which is fair enough, because of people like me. Say yours allowed one change every 30 seconds. A tick counts as a change too, so each chore takes a minute.

- Asking a mate to lunch and getting knocked back: **8 minutes**
- Loading a 2 MB web page: **about 15 months**

On the bright side, your internet provider would have no idea what you're up to. They'd just think you were very organised.

## Frequently asked questions

**This is dumb.**

True.

**Should I build it?**

You'd get kicked, banned or sent a nasty email. So, up to you.

**Will you build it?**

Can't, heaps to do.
