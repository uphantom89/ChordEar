# Conservatoire v4.6 | Functional Ear Training

[Tiếng Việt](README.md) · **English**

- **Melodic Chord Dictation**: hear a cadence and melody with accompaniment, then identify four chords by Roman numeral. The global library remains unchanged: 512 studies, 64 per level, easy to hard by default.
- **Major or Minor?**: listen to the phrase with accompaniment and identify its mode. The mode and key are revealed after you answer. Repeat plays the same phrase, and this module keeps a separate local score. It has 64 variants from four melodic patterns, eight tonics and two parallel modes.

## Solfege and guided progression

- In **Practice → Solfege**, hear a cadence and one target note, then choose its scale degree. After answering, play its resolution to the tonic. Switch the answer labels between **1–7**, **Movable Do** (Do-based minor), and **Movable Do · La minor** (La-based minor).
- Solfege has four levels with 20 cases each, from major 1–3–5 to mixed modes and octaves. Correctly complete **16 distinct exercises out of 20** to unlock its next level. Chord Dictation requires **52 of 64 distinct official exercises**; random and locally imported items do not count. Clear repertoire filters if needed to reach the threshold. Major/Minor identification has no levels.
- To skip the gate, choose **Configure → Settings → Unlock all levels** and type `OK` exactly. Progress and the override are stored on this device. New users start in Vietnamese; saved language choices are preserved.

## Settings

Choose **Configure → Settings → Interface language** to switch English/Vietnamese without changing the repertoire filter. Song titles are unchanged and generated AI prompts remain in English. To add a locale, follow the Vietnamese entry in `locales.js` with `name`, `dir` and `messages`. Preserve keys and placeholders such as `{wins}`. Missing messages fall back to English. Bump the shell cache version in `sw.js` for a new release.

All three modules share five instruments: Classical Nylon Guitar, Grand Piano, Piano (bright acoustic), Electric Piano and Acoustic Guitar (steel string). Each uses a separate [FluidR3_GM](https://github.com/gleitz/midi-js-soundfonts) preset, CC BY 3.0 US. Sample failures are reported without replacing the instrument with a synth.

## Deploy and use offline

1. Extract the full ZIP into the existing GitHub Pages publishing folder, alongside `index.html`. Keep the same URL to retain your existing browser data. No build is necessary.
2. Reopen online after publishing. Reload or close and reopen the Home Screen app if it still shows the old release. Use Safari Share → Add to Home Screen if you have not installed it.
3. From the Home Screen app, select **Configure → Settings → Download for offline**. Wait for **Offline ready · 5 instruments**. Initial setup needs Internet to cache the app, Tone.js and 100 MP3 samples (20 per instrument). MP3 files are not included in the ZIP.
4. Close the app, turn on Airplane Mode and turn off Wi-Fi. Reopen it. Try New phrase and Repeat in all three modules, and switch through all five instruments to verify real playback.

Run `node tests-learning.js` for v4.6 logic checks. Real playback on Safari iPhone has not been tested for this release. Download again if the browser clears the cache.

## Repertoire maintenance

Update `repertoire.js`, bump the shell cache version in `sw.js`, and publish to change the global library. AI Prompt Builder and JSON imports affect only this device. `tools/` contains the source files and generator. From the project root, `node tools/build.js` **overwrites** `repertoire.js`; back up manual edits first, then run `node tests.js`.

## v4.5: Statistics and targeted review

- **☰ → Statistics** filters by practice module, level, Major/Minor and musical key. Major/Minor identification has no levels. Whole-exercise and per-answer accuracy are separate. Common mistakes show the expected and chosen answer. Each group needs at least five attempts to enter the strengths comparison.
- The latest 1,500 graded attempts are stored on this device. Old aggregate scores remain, but detailed history starts with v4.5.
- With automatic review enabled, a missed item becomes eligible after two more graded attempts in the same module. Frequently missed items take priority. A successful review schedules the item four attempts later; two successive correct reviews remove it from the queue. Manual review can start earlier. The queue holds up to 150 items.

Test the new progress logic with `node tests-progress.js`.
