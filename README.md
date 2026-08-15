# आसान अंग्रेज़ी — Easy English

An English-learning web app for elderly Hindi speakers in India.

Everything the learner reads is in Hindi. Every English sentence comes with a
Devanagari pronunciation line and a Hindi meaning, and can be played aloud —
so no English reading ability is required to get started.

## What it does

- **9 lessons, 90 phrases** built around situations that actually come up:
  the doctor, the bank and pension, video calls with grandchildren, the market,
  travel, telling the time, and asking for help.
- **Listen to any phrase** at normal or slow speed, using the device's built-in
  text-to-speech. An Indian English voice is preferred when one is installed.
- **Practice sessions** of ten multiple-choice questions — Hindi to English,
  English to Hindi, and listen-and-choose.
- **Daily streak and per-lesson progress**, saved on the device.

## Design constraints

The audience is elderly, often long-sighted, frequently on an inexpensive
Android phone, and usually not confident with apps. So:

- Base text is 19px and can be scaled up to 1.5x from inside the app.
- Every tappable target is at least 56px tall, with clear separation.
- Contrast stays well above 4.5:1, and correct/wrong is marked with a ✓/✗
  symbol as well as colour.
- Nothing is timed, nothing is typed, and no answer is ever penalised.
- The layout holds without horizontal scrolling down to a 320px-wide screen.

## Running it

There is no build step, no framework, and no dependencies. Open `index.html`
in a browser, or serve the folder:

```sh
npx http-server .
```

It also works offline once loaded, and can be deployed as-is to any static
host — GitHub Pages included: enable Pages on this repository and point it at
the branch root.

## Installing it on a phone

The app is installable: opened over HTTPS and added to the home screen, it
gets its own icon, launches without browser chrome, and works offline
afterwards via `sw.js`.

- **iPhone / iPad** — open the URL in Safari (it must be Safari; Chrome on iOS
  cannot install), then Share → **Add to Home Screen**.
- **Android** — open in Chrome, then menu → **Install app** / **Add to Home
  screen**.

iOS ignores the manifest's `name` and `icons`, so the `apple-touch-icon` and
`apple-mobile-web-app-*` tags in `index.html` are not redundant with
`manifest.webmanifest` — without them iOS falls back to a screenshot
thumbnail and the full page title.

### Deploying to GitHub Pages

Settings → Pages → Source: *Deploy from a branch*, branch `<this branch>`,
folder `/ (root)`. Everything is served relative, so a project subpath like
`/English-Speaking/` works without changes.

## Single-file build

```sh
node build.js              # dist/easy-english.html  (~64 KB, complete document)
node build.js --fragment   # dist/easy-english.fragment.html (no document skeleton)
```

The bundler inlines the stylesheet and all five scripts, then fails loudly if
anything still points at a path rather than an inline `data:` URI. The result
is one file with no external references: it can be sent over WhatsApp, saved
to a phone, and opened from the downloads folder years later with no network
and no app store involved.

**This works on Android and desktop, but not on iOS.** iPhones have no way to
open a local HTML file properly — tapping it in the Files app gives a Quick
Look preview that restricts JavaScript, and `localStorage` is blocked on
`file://`, so the app cannot run or save progress. Use the hosted install
above for iPhone users.

Run the test suite against the bundle, not just the sources:

```sh
TARGET=dist/easy-english.html node tests/smoke.js
```

## Storage

Progress lives in `localStorage` under the key `angrezi-progress-v1`. There is
no account and no backend, so progress belongs to one browser on one device.
If storage is blocked (private browsing on some older phones) the app still
runs, keeps progress in memory for the session, and says so on the Progress
screen.

## Tests

```sh
npm install --no-save playwright
node tests/smoke.js                            # the app, from source
TARGET=dist/easy-english.html node tests/smoke.js   # the same suite, bundled
node tests/pwa.js                              # install and offline behaviour
```

`smoke.js` drives the real app in a headless browser and covers both the
voice-available and no-voice-installed paths, plus persistence, font scaling,
tap-target sizes, and layout at 320px.

`pwa.js` serves the folder from a subpath on localhost and checks the things
`file://` cannot reach: the manifest, every icon resolving, the iOS install
tags, service-worker registration and scope, and that the app still loads and
opens lessons with the network switched off.

## Project layout

```
index.html            app shell, bottom navigation, install tags
manifest.webmanifest  home-screen install metadata
sw.js                 offline cache for the hosted build
build.js              inlines everything into a single distributable file
tools/make-icons.js   regenerates the home-screen icons
assets/icons/         generated PNG icons (checked in; rerun the tool to change)
assets/css/styles.css all styling
assets/js/data.js     lesson content (the file to edit to add phrases)
assets/js/storage.js  progress and settings in localStorage
assets/js/speech.js   text-to-speech wrapper and voice selection
assets/js/quiz.js     question generation and review ordering
assets/js/app.js      views and hash routing
tests/smoke.js        end-to-end browser test
tests/pwa.js          install and offline test
```

## Adding content

Add entries to a lesson's `items` array in `assets/js/data.js`:

```js
{ en: 'Please speak slowly.', hi: 'कृपया धीरे बोलिए।', say: 'प्लीज़ स्पीक स्लोली',
  note: 'यह वाक्य सबसे ज़्यादा काम आता है।' }
```

`note` is optional. Phrase ids are derived from the lesson id plus the item's
position, so **append** to a lesson rather than reordering it — reordering
reassigns ids and shuffles existing learners' progress.
