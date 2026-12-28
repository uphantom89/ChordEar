# Conservatoire v4 — Melody-first Functional Ear Trainer

Hear a cadence, then a 4-bar melody **played together with its chords** (Classical Nylon Guitar or Grand Piano), and name each bar's chord as a Roman numeral.

## Files
| File | Role |
|---|---|
| `index.html` | Layout (one-screen Practice / Configure, hamburger menu) |
| `app.js` | Practice flow, settings, AI Prompt Builder, local import |
| `audio.js` | Tone.js sampler (FluidR3_GM nylon guitar / grand piano), melody + accompaniment on one timeline |
| `engine.js` | Levels, Roman-numeral theory, validation, de-duplication |
| `repertoire.js` | **Global data** — shipped to every user |
| `sw.js`, `manifest.webmanifest`, `icon.png` | PWA |
| `tests.js` | `node tests.js` — data & engine checks |
| `tools/` | Optional: `node tools/build.js` regenerates `repertoire.js` from `songs.js` + `user_seed.json` |

## Deploy (GitHub Pages)
1. Upload all files (keep folder structure) to the repo root.
2. **Repository** → Settings → Pages → Deploy from a branch → `main` / `(root)`. (Not the account-level "Verified domains" page.)
3. iPhone Safari → open the site → Share → **Add to Home Screen**.

## Data model
- **Global** = `repertoire.js`. To give *all* users new exercises: edit `repertoire.js`, bump `CACHE` in `sw.js`, commit.
- **Local** = AI Prompt + Import JSON. Stored in this browser's `localStorage` only; never overrides global entries (duplicates by id / title+artist / identical chords+melody are skipped).
- Entry: `id, title, artist, source ("song"|"original"), excerpt?, era, mode, level, order, difficulty (5 = hardest … 1), key, chords[4], melody[4]`.
  A melody bar is an array of MIDI numbers (1 beat each) or `[midi|null, beats]`.
- `source:"song"` = excerpt of a real **public-domain** melody (traditional / classical); the song name is shown in the app.

## Levels (pad changes with major/minor)
| L | Major | Minor |
|---|---|---|
| 1 | I V | i V |
| 2 | I IV V | i iv V |
| 3 | I IV V vi | i iv V VI |
| 4 | I ii iii IV V vi | i iv V VI VII |
| 5 | — | i iv v VI VII (natural minor) |
| 6 | + I6 IV6 V6 | + III V |
| 7 | + Imaj7 ii7 V7 vi7 | + V7 |
| 8 | + III V/V bVI bVII iv | + ii IV V/V |

Each exercise's level is the lowest level whose pool contains all its chords. Inside a level, exercises are ordered **hard → easy** (`order` 1 = hardest, `difficulty` 5 → 1; Configure → *Order in level* can flip to easy → hard) by a difficulty score (chord variety and changes, non-tonic start/end, new chords, non-chord tones, leaps, rhythm density).

## iPhone checks
- Sound starts only after a tap (New phrase). Silent switch: iOS 17+ uses `navigator.audioSession = "playback"`; on older iOS turn the switch off.
- First play downloads ~20 samples per instrument (Wi-Fi); afterwards they are cached by the service worker.
- After an update, close and reopen the Home-Screen app (bump `CACHE` in `sw.js`).

## v4.2
- 64 global studies per level (32 VN and 32 EN). Difficulty order uses the same score across both libraries; Configure can reverse it. New phrase proceeds without repetition until the filtered list is exhausted.
- Duplicate melody check compares rhythm and relative pitch, so transposing a melody alone is not a new study. Four existing original studies were given distinct melodies; names, IDs and chords were retained.
- Repeat replays the current exercise in the last phrase playback mode. Playing Cadence alone does not replace that mode.
- Real themes are short, sometimes transposed or rhythmically adapted teaching excerpts. Their chord tracks are teaching harmonizations, not authoritative transcriptions. This release adds two traditional themes. Existing transcriptions have not all been checked against editions.

### References for newly added traditional themes
- [Au clair de la lune, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ly_au_clair_de_la_lune_accords_melodie_paroles.png): reference for the traditional tune, not the source of the teaching chord track.
- [Frere Jacques, Anotona](https://anotona.com/en/pieces/frere-jacques/): traditional melody reference.
