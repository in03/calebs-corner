---
title: "It’s Just a Switch"
description: "A Christmas present for Dad, and the hunt for a telegraph key."
date: 2026-12-02
kind: essay
tags: [clackbox]
---

## The Brief

This Christmas the family agreed on second-hand presents only. A perfectly sensible rule, which I immediately made difficult for myself.

My Dad likes vintage tech and handmade gifts. He was an appliance electrician, fixing old hi-fis, TVs and radios, before they stopped existing. (The electricians, I mean. Although also the hi-fis.) He’s also done time as a Microsoft sysadmin with an interest in Linux, so he’s the sort who’ll want to know what’s inside.

So the present needed to be old, do something, have insides worth poking at, and be finished by Christmas.

## The Idea

A telegraph key is a switch. You press it and two bits of metal touch. You let go and they stop. That’s pretty much it, and has been since well before radio.

I wanted to give it Wi-Fi.

Type a message on your phone and the key taps it out by itself in Morse code, beeping as it goes. Tap it yourself and the letters show up on your phone. There’s no app and no internet. The box runs its own network and serves up a little web page. Seemed simple enough, and would make a neat little interactive trainer from someone who is completely unqualified to teach Morse code.

The cast:

- A **Raspberry Pi Pico W**, a thumb-sized computer with Wi-Fi, running the show.
- A **solenoid**, which is a coil of wire with a metal rod through it. Power the coil and the rod jumps. This is the invisible finger.
- A **MOSFET module**, an electronic switch that lets the tiny computer boss the solenoid around without doing the heavy lifting itself.
- A **speaker and amplifier**, for the beeps (and screaming goat mode)
- **One telegraph key**, which I did not have.

## The Hunt

By 7 November I had some parts: battery, wires, protoboard, Pi, speaker. But I didn’t have a nice box, I didn’t have the keyer, and none of the code was written.

So, most of a project, minus the project. The budget was $50 and I was struggling to find a key alone on Marketplace or eBay that was less than double that. Finally one turned up. An old Soviet unit. It was in Ukraine for $45 including postage.

| Item | Cost | Notes |
| --- | --- | --- |
| Pico W, battery, wires, speaker | $0 | Already had them, so free, right? |
| Soviet telegraph key | $45 | 90% of the budget, 100% of the charm |
| Two solenoids | About $11 | Bought an extra as a backup |
| Everything else | More than $0 | We don’t need to talk about it |

Then it was a matter of waiting for a lump of Soviet hardware to cross the world before Christmas. It landed on 2 December. I’d already started on the box the day before, using photos from a similar listing and a sheet of A4 for scale, which is about as precise as it sounds.

## The Worry

Plenty of this I could build without a key. The code can be tested on a PC with a pretend one, and a beep doesn’t care what pressed the button. The part I couldn’t fake was the finger.

When I sketched out the plan with Claude (who’s done a fair share of the code and CAD), the biggest risk on the list wasn’t the software. It was getting a little solenoid to actually move the key.

Still, it’s just a switch. All I had to do was find a way to press it.

In posts to come, I’ll cover the build.

Cheers!
