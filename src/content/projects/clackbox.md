---
title: Clackbox
tagline: A Soviet telegraph key with Wi-Fi. It taps out your typing and types out your tapping.
status: Has a goat mode
order: 1
stack: [Raspberry Pi Pico W, MicroPython, Solenoid, 3D printed box, One (1) Soviet telegraph key]
links:
  - { label: Play with it, href: 'https://clackbox.trevatt.co' }
  - { label: Spin it yourself, href: 'https://in03.github.io/clackbox/f1b.html' }
  - { label: Source, href: 'https://github.com/in03/clackbox' }
---
I made this as a Christmas present for my Dad. He likes vintage tech and handmade gifts, and our agreement was second-hand presents only. So, naturally: a Soviet telegraph key with a web server in it.

Type a message on your phone and a solenoid whacks the key to send it in Morse. Tap the key yourself and the letters show up on the page.

- It runs its own Wi-Fi network, so it works with no internet. Ideal for the apocalypse.
- Hold the key for 2 seconds to backspace a letter, or 3 to delete the whole word. It's basically a keyboard with one key.
- A friend can work your box from their own browser. Choose that friend carefully.
- It never holds the solenoid on for more than 10 seconds, because it would cook.
- It can bleat like a goat instead of beeping. **This is the most important feature.**
