---
title: Not a Haiku
tagline: Counts your syllables as you type, so you can have your fingers back.
status: Revamped, minus the critic
order: 4
stack: [Svelte, A very small neural network, A very large dictionary, Quite a few rocks]
links:
  - { label: Write one, href: 'https://haiku.trevatt.co' }
  - { label: Source, href: 'https://github.com/in03/not-a-haiku' }
---
I built this for GitHub's For the Love of Code. V1 turned your to-do list into poetry, then had an AI critic rate it, whether or not you were emotionally ready. Then GitHub [retired the models](https://github.blog/changelog/2026-07-30-github-models-is-now-retired/) he ran on. He was a harsh critic, but he was free.

V2 is quieter. You type, and it lays down a stone for every syllable. Fill a line and the next one starts by itself. Finish the poem and it settles into the ground with the others.

- **It knows its words.** 126,000 of them come from a pronunciation dictionary. Anything it hasn't heard of goes to a tiny neural network in your browser, which guesses right about 96% of the time.
- **It's not only haikus.** It also does tanka, cinquain, shadorma, nonet and etheree. Hence the name.
- **It won't judge you.** If your poem isn't quite a haiku, you can keep it anyway. It just gets a label that says so.
- **It remembers.** Poems sync between devices through a private GitHub Gist.

If you miss the critic, [V1 is still on GitHub](https://github.com/in03/not-a-haiku/tree/v1).
