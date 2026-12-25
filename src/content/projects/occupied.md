---
title: Occupied
tagline: Tape your phone inside the toilet door. When someone knocks, somebody answers.
status: In testing (on my kids)
order: 2
stack: [ElevenAgents, Eleven v3 Conversational, Edge Impulse, React, Sticky tape]
links: []
---
My kids think this is the funniest thing I've ever made, and I can't argue.

You tape a phone to the inside of the bathroom door, slide the bolt to OCCUPIED, shut the door and walk away. When someone knocks, an [ElevenLabs ElevenAgent](https://elevenlabs.io/docs/eleven-agents/overview) answers. It's on the toilet. It would like some privacy.

Keep knocking and it gets worse. The agent knows how long it's been since somebody last bothered it, so one knock gets an awkward "in here!" and a whole flurry gets hysterics. Leave it alone for a minute and it's genuinely shocked when you come back.

## Who's in there?

- **Hysterical** opens with "Oh weee! Sorry, in here!" and goes downhill.
- **Pirate** has claimed the bathroom as his personal quarters.
- **Grumpy Grandpa** was annoyed before you knocked.
- **Posh** is old money, and utterly mortified.
- **Surfer** is catching a very different kind of wave.

## How it works

1. **Feel the knock.** A small machine learning model on the phone watches the accelerometer, so it feels the door move instead of listening out for it. There's a microphone option for doors you can't stick a phone to.
2. **Panic.** The voice is Eleven v3 Conversational. ElevenAgents has an [Expressive Mode](https://elevenlabs.io/docs/eleven-agents/customization/voice/expressive-mode) that lets the agent use audio tags, so it can give itself stage directions like `[flustered]` and actually deliver them. Adding `[yelling]` to everything turned out to be good engineering.
3. **Hide the lag.** Sometimes the language model takes a while to think. When it does, a [soft timeout](https://elevenlabs.io/docs/eleven-agents/customization/conversation-flow#soft-timeout) fills the gap with a bodily noise. It's the only app I know of where that makes it feel *more* responsive.

## What's next

- **Quicker comebacks.** Right now it's speech to text, then a language model, then text to speech. One realtime model doing the lot should beat that.
- **An actual app.** Browsers don't hand over accelerometer data fast enough to catch every knock, so it needs to be a native app. Apple would like some money for that, so it's not published yet.
- **Or no accelerometer at all.** ElevenLabs Scribe can [tag audio events](https://elevenlabs.io/docs/eleven-creative/playground/speech-to-text) as well as words, so it might be able to do the knock detection instead.
- **Bring your own key**, so your prank isn't on my bill.
