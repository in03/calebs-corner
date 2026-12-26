---
title: To-Do List Protocol
tagline: Texting, except every message is a pile of chores on a shared to-do list.
status: It works. Sorry.
order: 6
stack: [TodoMVC, PeerJS, TCP (in spirit), Regret]
links:
  - { label: The original README, href: 'https://github.com/in03/TLP' }
---
It's time to-do list apps were good for something. TLP uses one to send messages. My end adds chores, your end ticks them off, and the two never talk to each other any other way.

The app up there is [TodoMVC](https://todomvc.com), the to-do list developers have been rebuilding in every framework for over a decade. It's the real thing. I took out one word so it wouldn't steal your cursor, and otherwise it has no idea it's a telephone.

## How it works

Underneath, it's an unnecessary remake of TCP, the thing that gets data across the internet in one piece. Carrier pigeons have [their own standard](https://www.rfc-editor.org/rfc/rfc1149) for this. Chores deserved one too.

1. **Say hello.** One end adds a chore. The other adds one back and ticks the first. That's a handshake. (I skipped it up there. You're welcome.)
2. **Chop it up.** The message goes out three characters at a time, one chore each.
3. **Tick it off.** A ticked chore means "got it". The more ticks come back, the more chores go out at once, up to four.
4. **Nag.** If nobody ticks a chore, it gets written out again. After eight goes TLP assumes they've moved house.
5. **Hang up.** One last chore, and only once the whole message is in.

## What's next

Plugging it into a to-do app with an actual server, so it can annoy people in two different houses. Most of them limit how often you can add things, which is fair enough, because of people like me.
