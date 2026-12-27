# Conservatoire

A static progressive functional harmony ear trainer with major/minor Roman numeral pads, 8 levels, nylon/piano/synth options, local repertoire merging, mistake review, and an installable PWA shell.

## Deploy with GitHub Pages
1. Create a public repository (for example `conservatoire`).
2. Upload **all six files** into the repository root: `index.html`, `repertoire.js`, `manifest.webmanifest`, `sw.js`, `icon.svg`, `README.md`.
3. In the **repository** choose **Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save**. Do not use account-level **Settings → Pages → Verified domains**.
4. Open `https://YOUR-USERNAME.github.io/conservatoire/`. On iPhone Safari use **Share → Add to Home Screen**.

## Repertoire updates
- `repertoire.js` is the shipped baseline (`window.CONSERVATOIRE_REPERTOIRE`). Entries need `id`, `title`, `artist`, `era`, `mode`, `level`, `key`, exactly 4 `chords` and optional MIDI `melody`.
- Configure → AI Prompt Builder generates a request with existing `id|title|artist|era` and the chord whitelist. Paste Delta (`add_VN`, `add_EN`) or Full (`version`, `VN`, `EN`) JSON into Apply / Merge JSON.
- **Merge affects only localStorage on that browser.** It does not commit to GitHub. Use Copy JSON and manually replace the `window.CONSERVATOIRE_REPERTOIRE = ...;` object in `repertoire.js`, then commit/push to publish the new baseline. Existing browser localStorage takes precedence until cleared.
- Remove duplicates uses IDs and normalized title+artist. Reset defaults resets settings, not the repertoire.

## iOS Safari checklist
- Start audio with a user tap; verify Replay after installing to Home Screen.
- Test silent/mute switch and output volume with actual device. iOS audio policies vary.
- Test nylon and piano sample loading on Wi-Fi; confirm synth fallback when sample requests fail.
- Install as PWA and verify the shell opens offline. **Tone.js is loaded from CDN and samples are remote, so offline audio is not guaranteed.** For full offline audio, vendor Tone.js and audio samples into the repository and update paths/cache.
- Change `conservatoire-v1` in `sw.js` when releasing a new shell to invalidate the cache.

## Limitations
- Included tracks are **original style studies**, not verified chord transcriptions of named commercial songs. This avoids presenting unverified harmonies as facts or reproducing copyrighted melodies.
- Mode/level choices at L1-L4 permit simplified minor drills. Higher-level extensions are deliberately broader.
- The app is a standalone static prototype. Audio timing, sampler availability, and Safari behavior require physical-device verification.
