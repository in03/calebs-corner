---
title: Not a Haiku
tagline: Counts your syllables as you type, so you can have your fingers back.
status: Due for a revamp
order: 5
stack: [Svelte, A very small neural network, A very large dictionary, GitHub Models, Confetti ofc]
links:
  - { label: Write one, href: 'https://haiku.trevatt.co' }
  - { label: Source, href: 'https://github.com/in03/not-a-haiku' }
---
I built this for GitHub's For the Love of Code. It turns tasks into poetry, which is the least efficient thing you can do with a to-do list. (That's not true. [TLP](/work/tlp) exists.)

You type, it counts. Go one syllable over and it won't let you. Get it right and there's confetti.

- **It knows its words.** 126,000 of them come from a pronunciation dictionary. Anything it hasn't heard of goes to a 31KB neural network in your browser, which guesses right about 96% of the time.
- **It's not only haikus.** It also does tanka, cinquain, nonet and etheree. Hence the name.
- **It has opinions.** AI will rate, critique and tag your poem, whether or not you're emotionally ready.
- **It remembers.** Poems sync between devices through a GitHub Gist.
