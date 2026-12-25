---
title: TLP
tagline: Sends messages by writing them on a shared to-do list, three letters at a time.
status: It works. Sorry.
order: 6
stack: [PeerJS, A to-do list app, TCP (in spirit), Regret]
links:
  - { label: Open it on its own, href: '/tlp' }
  - { label: The original README, href: 'https://github.com/in03/TLP' }
---
TLP stands for To-Do List Protocol. It's time to-do list apps were good for something, so this one unnecessarily re-implements TCP, the thing that gets data across the internet in one piece. Carrier pigeons have [their own standard](https://www.rfc-editor.org/rfc/rfc1149) for this. Chores deserved one too. The two ends up there never message each other directly. All they share is a list of chores.

## How it works

1. **Say hello.** The sender adds a chore. The receiver adds one back and ticks the first. That's a handshake.
2. **Chop it up.** Your message goes out three characters at a time, one chore each.
3. **Tick it off.** A ticked chore means "got it". The more ticks come back, the more packets go out at once, up to four.
4. **Nag.** If nobody ticks a packet, it gets written out again. After eight goes TLP assumes they've moved house.
5. **Hang up.** One last chore, and only once every packet is in.

## Ways to ruin it

- Hit **Lose one** and watch the Sender notice.
- Edit a packet in either list. Every one carries a checksum, so the Receiver refuses to tick it.
- Delete one. Same deal.
- Add your own chores in the middle. TLP politely ignores them, and so will you.
- Add a third end. They'll get the message too, which makes it multicast.
- Pick **Habitica**, which allows one call every 30 seconds. Put the kettle on.

PeerJS keeps the list in sync, so the other end can be a different tab, your phone, or a friend with a free afternoon. There's no Todoist or Microsoft To Do version yet, mostly because I'd like to keep my accounts.
