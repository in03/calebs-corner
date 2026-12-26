# Notes for whoever's helping

Caleb's personal site: Astro, no framework islands. `README.md` covers adding posts and running it. Pushing to `master` deploys to calebtrevatt.com. Fetch first, because he posts notes straight to `master` from his phone.

## Everything that moves needs a 2D-safe version

Every interactive thumbnail, 3D scene and page animation has to look finished without WebGL and without motion. Build both versions at the same time, never "later".

- **Still:** make it from the same model or shader, not an unrelated photo. Stills live in `public/media/stills`.
- **No WebGL, or 3D switched off:** show the still. `scene()` in `src/gl.ts` does this for full-screen shaders. `src/box.ts` and `Corner.astro` do it themselves, and must check `burned()`.
- **Reduced motion:** show the finished state. Use `still` from `src/gl.ts`, or `play()` from `src/play.ts`, which handles it.
- **Phones take WebGL away in the background.** Handle `webglcontextlost` (with `preventDefault()`) and rebuild on `webglcontextrestored`. It isn't a crash.
- **Off screen:** stop drawing.
- **Check four ways before publishing:** normal, WebGL blocked, reduced motion, phone width.

## Voice

Dry, whimsical, slightly random. Short sentences, plain words. **Not super Aussie:** the thick slang belongs to SlangLang only. No ghost jokes. No em dashes.

Half-formed ideas are written as "what if" and "imagine if", not as finished projects.

Rewritten old posts keep their original `date` and get an `updated` date.

## Commits

Short subject with a gitmoji in front, in his name.
