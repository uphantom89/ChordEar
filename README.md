# Conservatoire V2 · Melody-first Functional Ear Trainer

Static web app / installable PWA. No build step. Tone.js and real instrument samples are loaded from external CDNs.

## Install on GitHub Pages
1. Create a public GitHub repository, e.g. `conservatoire`.
2. Upload all project files to the repository root.
3. Go to **repository Settings → Pages → Build and deployment → Deploy from a branch → main → /(root)**. Do **not** use account Settings → Pages → Verified domains.
4. Open `https://YOUR-USERNAME.github.io/conservatoire/` in iPhone Safari, tap Share → Add to Home Screen.
5. On each release update `CACHE` in `sw.js`, commit changes, then refresh the app.

## Practice
- Tap **New phrase** to unlock Web Audio and play a tonic cadence followed by four bars of melody **simultaneously** with accompaniment.
- Compare **Melody + Chords**, **Melody only**, **Chords only**. Each bar has four or more melody notes.
- Answer four Roman numerals; the pad is synchronized with major/minor and level. Incorrect answers go to the review queue.
- Configure VN/EN, decade, level, mode, source, tempo, instrument and accompaniment.

## Data
- Baseline is `window.CONSERVATOIRE_REPERTOIRE` in `repertoire.js`. Every entry has `id`, `title`, `artist`, `era`, `mode`, `level`, `key`, `chords` (4 Roman labels) and `melody` (4 arrays of MIDI notes).
- AI Prompt Builder generates an anti-duplicate prompt. Paste Delta `{"add_VN":[],"add_EN":[]}` or Full `{"version":2,"VN":[],"EN":[]}` into Apply / Merge JSON.
- Import affects **localStorage only**, not the GitHub repository. To publish additions, use Copy JSON and manually update `repertoire.js` before committing. Existing localStorage overrides new baseline until Restore seed library is used.
- The 50 bundled tracks are **original teaching studies** evoking decade styles, not verified transcriptions of commercial songs.

## Audio and limitations
- Audio uses two synchronized scheduled voices. Melody is louder than harmony. The two Configure options are **Classical Nylon Guitar** and **Grand Piano**, using sampled instruments via Tone.Sampler and FluidR3_GM. If samples cannot load, the app uses a temporary synthesis fallback (not an extra instrument option). Offline sampled audio is not guaranteed unless Tone.js and sample assets are hosted locally.
- iOS Safari audio requires user interaction. Test sound with hardware mute switch, Bluetooth/headphones, and Home Screen launch. Test offline by loading online first, closing/reopening the PWA in airplane mode.
- `@import` Google Fonts is optional; fallback fonts are provided offline.
- No actual device/browser listening test has been performed in this environment. See automated checks in `tests.js`.

## Level compatibility note
The 40 new studies retain the levels supplied by the user. Some Level 1–3 entries contain advanced chords (V7, ii7, Imaj7, etc.). The answer pad dynamically includes all chords in the selected study, even when beyond the nominal level. Reclassify these studies later if strict progressive difficulty is desired.
