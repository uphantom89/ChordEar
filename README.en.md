# Conservatoire v4.3 | Functional Ear Training

[Tiếng Việt](README.md) · **English**

Conservatoire trains you to identify chords by Roman numeral while listening to melody and accompaniment. Version 4.3 adds an offline download without changing the 512-exercise v4.2 repertoire.

## 1. Deploy to GitHub Pages

1. Extract the **full v4.3 ZIP** into the repository's current publishing folder, where `index.html` already lives. Do not upload an extra wrapper folder.
2. Commit the files, wait for GitHub Pages to publish, and reopen the app online. For an existing site, keep its current publishing source. For a new site, select the branch and folder containing `index.html` under **Settings → Pages → Deploy from a branch**.
3. Keep the existing site address to continue using scores, preferences and imported studies already saved in the browser.

The full ZIP includes the updated `index.html`. No manual script-tag edits are required.

## 2. Use offline on iPhone

1. While online, open the site in Safari, choose **Share → Add to Home Screen**, and launch from the Home Screen icon.
2. Go to **☰ → Configure → Settings → Download for offline**. Wait for **Offline ready · Nylon Guitar + Grand Piano**. Initial setup downloads the app files, repertoire, Tone.js and 40 samples, 20 per instrument.
3. Close the app, turn on **Airplane Mode** and turn off Wi‑Fi. Reopen from the Home Screen and try **New phrase → Repeat → Check**, first on **Classical Nylon Guitar** and then on **Grand Piano**.

**Offline ready** confirms file availability, not successful audio playback. If files are cleared or a download fails, reconnect and retry. The built-in Prompt Builder assembles text locally; sending it to an external AI service still requires a connection.

## 3. Data and files

- `index.html`: Practice and Configure, with offline integration.
- `app.js`, `engine.js`, `audio.js`: Practice flow, harmony logic and synchronized melody plus accompaniment.
- `repertoire.js`: Shared global library of 512 exercises across eight levels.
- `offline.js`, `sw.js`: Offline controls, progress and Cache Storage.
- `manifest.webmanifest`, `icon.png`: Home Screen configuration and icon.
- To publish a library change for everyone, edit `repertoire.js`, bump the cache version in `sw.js` and redeploy. AI Prompt Builder and JSON imports do not change the repository.
- Audio source: [FluidR3_GM via midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts), CC BY 3.0 US. MP3 samples are downloaded during setup and are not bundled in the ZIP.

The earlier offline patch was exercised in Chromium with test fixtures. This ZIP passed syntax and repertoire checks; real-sample playback on iPhone has not been verified.

## 4. Regenerate the repertoire (optional)

The `tools/` folder contains `build.js`, `songs.js` and `user_seed.json`. The app includes the generated `repertoire.js`, so no build is needed to deploy. After changing the source data in `tools/`, run `node tools/build.js` followed by `node tests.js` from the project root. The build **overwrites** `repertoire.js`; commit or back up manual edits first.
