---
title: "Stirling Work"
description: "What can you do with a thousandth of a watt?"
date: 2027-01-02
kind: essay
tags: [stirling]
---
For Christmas I gave my Dad [a telegraph key with Wi-Fi](/work/clackbox), and he gave me a Stirling engine.

You sit it on a hot drink and the wheel goes round. There’s air sealed in the base and as it gets shuffled between the hot plate at the bottom and the cool plate at the top, it swells and shrinks and pushes a little piston. There’s no battery and no plug, just a drink going cold.

I wanted to make it more useful, and actually do something with the minuscule power it puts out. Since it already lives on top of a hot drink, it may as well tell me when the drink is ready.

## The Budget

First I needed to know how minuscule. I put a dot of green marker on the flywheel, got it going with a finger from a crawl, and filmed it speeding up at 60 frames a second. Here it is at less than half speed:

<video controls muted loop playsinline preload="none" poster="/media/stirling-work/spin-up.webp" width="960" height="540" aria-label="Slow motion: a finger sets the flywheel going and it speeds up, with a green dot going round on the rim"><source src="/media/stirling-work/spin-up.mp4" type="video/mp4"></video>

It went from 145 rpm to 247 rpm in about 11 seconds. If you know how heavy the wheel is, how quickly it speeds up tells you how much power is left over. The trouble is, I don’t know how heavy the wheel is. It looks like it’s just push fit, but I could be wrong, and I don’t want to break it just to weigh it before I’ve even committed to the project. So this is a crude test with a guess in the middle of it, but it comes out at around **one milliwatt**, and an ordinary little LED wants about 40.

My first plan was an e-ink display, or a speaker with a recorded message, or both. I really wanted it to say “Your drink is currently 50 degrees. A little too hot still.” By my estimates, a 15 minute drink would give me about 130 millijoules to spend, so I went shopping:

| Idea | Cost in millijoules | Verdict |
| --- | --- | --- |
| A beep | Under 10 | Affordable, but not exactly exciting |
| One e-ink screen update | 80 | One per drink, so choose your words carefully |
| One spoken sentence | 200 | Over budget |
| Asking the internet to say it ([ElevenLabs](https://elevenlabs.io)) | 1,000 or more | About eight drinks |

## The Harvester

To spend any of it, I’d have to turn a spinning wheel into electricity. The plan was six little magnets in the gaps of the flywheel, with a coil of very fine wire sitting just behind them.

<img class="photo" src="/media/stirling-work/coil-on-photos.webp" alt="Two photos of the engine with a 3D model drawn over them: magnets in the flywheel, a coil behind it on a blue bracket, and a green circuit board" width="1600" height="923" loading="lazy">

<img class="photo tall" src="/media/stirling-work/coil-exploded.webp" alt="The same design pulled apart: magnets and their holders, the flywheel, the coil, the bracket and the circuit board" width="840" height="880" loading="lazy">

What comes out of a coil like that is far too weak and wobbly to run anything directly. You need an energy harvester, which is a chip that sips from a feeble source, boosts the voltage, and saves it up in a capacitor until there’s enough to do something with. It’s like a piggy bank, if you were paid in crumbs.

It has to start from completely flat, on almost nothing, and leave the engine enough power to keep turning. That’s a pretty specialised chip and it’s priced like one. This is what I found:

| Board | Price | The catch |
| --- | --- | --- |
| BQ25570 | A$15 | Could take half an hour to wake up, and by then the drink is cold |
| LTC3588 | A$20 | Needs about 4 volts to start, but my coil might make 3 |
| AEM10941 | US$20 | The Goldilocks energy harvester. Just right, but posted from the Netherlands |
| AEM10941, official version | A$453 | Plus A$19 postage |

The magnets, wire and other bits to test the coil were another A$50 or so, and I can get an entire microcontroller for less than most of these boards. Even with the good one, it’d take about 10 minutes to save up enough to switch on, and by then the drink might be ready anyway… so I couldn’t stomach it.

I did look into just pressing a little motor against the wheel, but the friction alone would’ve used more than the engine has to give.

## The Flag

So despite my desire to run everything off the engine, I bent my rules a bit to run a tiny microcontroller off a coin cell, which would handle the temperature and triggering a latch. Going from mechanical to electrical and back to mechanical again was just going to have too much loss, and I didn’t want to chance the harvester if it was still not enough. That leaves the engine with the jobs it’s good at, which are going round and hitting things.

The microcontroller sleeps until the wheel starts turning. There are two little magnets on the rim and a switch that closes whenever one goes past, so the engine is its heartbeat. Then it keeps an eye on the temperature, and when the drink is ready:

1. A latch lets go.
2. A bell swings into the path of the flywheel, which rings it over and over until somebody comes.
3. A little paper flag climbs a flagpole, slowly, on a hoist with pulleys.

<div class="model tall"><a class="poster" href="/box/stirling.html?embed=1" data-title="A 3D model of the engine with a tall flagpole. The bell swings in against the flywheel and a red flag climbs the pole"><video class="light" muted loop playsinline preload="none" poster="/media/stills/stirling-work-flagpole.webp" width="720" height="900" aria-label="A 3D model of the engine with a tall flagpole. The bell swings in against the flywheel and a red flag climbs the pole"><source src="/media/stirling-work/flagpole.mp4" type="video/mp4"></video><video class="dark" muted loop playsinline preload="none" poster="/media/stills/stirling-work-flagpole-dark.webp" width="720" height="900" aria-label="A 3D model of the engine with a tall flagpole. The bell swings in against the flywheel and a red flag climbs the pole"><source src="/media/stirling-work/flagpole-dark.mp4" type="video/mp4"></video><span>Turn it in 3D</span></a></div>

The flag is spring loaded, and I’m the one who winds it back down, so I’m really the one powering it. The coin cell only has to open the latch. I thought about a solenoid, [having some history there](/writing/string-theory), and a tiny geared motor would be the sensible choice. But then I found out about **nitinol**, which is a wire that shrinks when you heat it. Run a bit of current through it and it pulls, let it cool and a spring stretches it out again. It only shrinks by about 4%, so it’s never going to hoist a flag, but it might just trip a latch. I’ve never used it and I have no idea what I’m doing, which is sort of the point. I like to challenge myself, and I don’t usually take on things I’m already familiar with.

The bell is on a diet. In simulation the wheel copes with 3 to 5 grams, and 12 pretty much stops it, so I’m looking for a bell that weighs less than a 10c coin.

## A Music Box?

The flag needs to go up slowly, and a spring on its own would fling it. In the model there’s a little geared damper to slow it down, like the ones in soft-close lids. The one I found is A$33, which is a bit pricey for a part whose whole job is to get in the way.

A cheeky hack might be a wind-up music box, because it already has a spring and a tiny spinning fan that stops the song from finishing in two seconds, and it comes with free music.

<div class="model"><div class="poster"><video class="light" muted loop playsinline preload="none" poster="/media/stills/stirling-work-music-box.webp" width="1120" height="840" aria-label="A close-up of the same model with a small music box movement on the top plate. Its drum and fan spin as the flag climbs behind the flywheel"><source src="/media/stirling-work/music-box.mp4" type="video/mp4"></video><video class="dark" muted loop playsinline preload="none" poster="/media/stills/stirling-work-music-box-dark.webp" width="1120" height="840" aria-label="A close-up of the same model with a small music box movement on the top plate. Its drum and fan spin as the flag climbs behind the flywheel"><source src="/media/stirling-work/music-box-dark.mp4" type="video/mp4"></video></div></div>

The only music box I have at the moment is from a biscuit tin and it plays “Silent Night”…

## The Point

It’s very Wallace and Gromit: springs, pulleys and a flag-raising ceremony, for a problem that didn’t really need solving. I could just take a sip, but I love this overcomplicated Rube Goldberg aesthetic.

If it goes well, I might come back to the harvester and try to run the whole thing off the engine. Low energy projects seem to be capturing my interest lately. (I’m still thinking about the [potato](/thinkering#2027-01-01-131330).)

For now, none of this exists outside of 3D vis and imaginings. The next practical step is right-sizing the battery for the nitinol. By my sums the wire wants about 50 milliamps for a second or so, which is close to all a little coin cell can give, so I need to find out if one can open the latch or if I need something bigger.
