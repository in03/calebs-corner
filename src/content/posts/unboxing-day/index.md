---
title: "Unboxing Day"
description: "Gift reception and learnings"
date: 2026-12-25
kind: essay
tags: [clackbox, morse, pi]
---
<img class="photo" src="/media/unboxing-day/finished.webp" alt="The finished Clackbox: a white printed box with a telegraph key bolted to the lid" width="1200" height="901" loading="eager">

Christmas Day success! 🙌 Dad was blown away by the gift and the effort. At first he thought I’d bought a product or a kit, until he realised the parts looked familiar (he had printed some of them, after all) and our last name was the domain name.

I’m really glad that the key tapping out the message by itself was a cool factor for him. I spent the most time on that, and it was arguably superfluous. It only really needed to beep. But a solenoid actuating it, and the clunky noises, just make it feel so much more authentic and mechanical, and I think that really landed.

The onboarding was trickier. I’d spent a long time working with it, so all the novel concepts were clear to me. Word finish timing and backspacing especially were confusing until I showed him. He also tried to connect to the device before plugging it in. Obvious to me, but a bit of an absent first step in my instructions.

A future consideration would be to make the onboarding more of an interactive tour. Walk through the usage of each feature in realtime. It would be significant work, but hopefully no firmware changes needed.

He hasn’t had a chance to try the Remote Play feature yet, but hopefully I can build another key without the second-hand gift constraint and we can get some true remote comms going and make learning Morse a lot more fun.

I’m still surprised the solenoid actuation works. I didn’t want to optimize further in case I made things worse, so the current implementation does lack a bit of polish as you can see in the images here.

<img class="photo" src="/media/unboxing-day/solenoid-ties.webp" alt="The solenoid held to its printed mount plate with two cable ties" width="1200" height="900" loading="lazy">

The monofilament line here is quite heavy and I would have liked a much thinner more flexible line. It would have been less visible and easier to pull, but this is what I had.

<img class="photo tall" src="/media/unboxing-day/line-loops.webp" alt="Heavy fishing line looped and knotted through the printed arm on the end of the solenoid" width="1200" height="1600" loading="lazy">

<img class="photo" src="/media/unboxing-day/line-wheel.webp" alt="The fishing line curving round the printed wheel beside the solenoid" width="1200" height="900" loading="lazy">

The cabling is not very convenient either. The speaker leads are too short and the solenoid leads too long.

The cable and strain reliever aren’t really necessary here. If the Pi was right up against the wall, a neat hole in the box would work for the port.

I never intended to ship protoboard. I was hoping to solder the components onto perf board, but unfortunately the pitch (distance between holes) did not match my Pi, causing it to bow significantly.

<img class="photo" src="/media/unboxing-day/wiring.webp" alt="The opened box: speaker under the lid, Pi on protoboard, the cable and strain reliever, and loose solenoid leads" width="1200" height="900" loading="lazy">

Still, not bad for a prototype, and my proposed MkII addresses much of this.

Here’s a first stab at a mostly printed key. I’d like a custom PCB that integrates the DAC, driver and speaker (the current one is enormous and was the best suited from local stores under a Christmas deadline when the original 3” one melted). Instead of a cradle, pulley or direct drive, this one uses a bell crank for leverage and a horizontally mounted solenoid.

<div class="model"><a class="poster" href="/box/mk2c.html?embed=1&amp;solid=arm,knob,scr_knob,scr_tail,scr_stop,scr_spring,jamnuts,springcap,spring,solenoid,plunger,domenut,crank,crankpin,pushrod,stopscrew&amp;hide=pcb,esp,comps,usb,speaker,gasket,plug,spkwires,keywires,solwires&amp;cam=-300,-90,80" data-title="Concept key with a bell crank and a sideways solenoid, casing see-through"><picture class="light"><source media="(prefers-reduced-motion: reduce)" srcset="/media/stills/unboxing-day-concept.webp"><img src="/media/unboxing-day/concept-anim.webp" alt="Concept key with a bell crank and a sideways solenoid, casing see-through" width="1080" height="810" loading="lazy"></picture><picture class="dark"><source media="(prefers-reduced-motion: reduce)" srcset="/media/stills/unboxing-day-concept-dark.webp"><img src="/media/unboxing-day/concept-dark-anim.webp" alt="Concept key with a bell crank and a sideways solenoid, casing see-through" width="1080" height="810" loading="lazy"></picture><span>Turn it in 3D</span></a></div>
