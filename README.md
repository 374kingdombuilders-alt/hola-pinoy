# Hola Pinoy 🇵🇭 → 🇪🇸

**Learn Spanish the Filipino way.** A mobile language-learning app made for Filipino learners, with every word explained in **Filipino and English**.

Filipinos already know hundreds of Spanish words: *mesa, silya, kutsara, bintana, Lunes, Martes, sapatos, kusina...* Hola Pinoy builds on that. Every Spanish word that lives on in Filipino gets an **"Alam mo na!"** badge, so you can see how much you already know.

## Download

Get the latest APK from the [**Releases page**](../../releases/latest), open it on your Android phone (Android 8.0+), and allow "Install unknown apps" if asked.

For pronunciation audio, your phone needs a Spanish text-to-speech voice:
*Settings → Text-to-speech → Google → Install voice data → Spanish*.

## Features

- **12 units, 128 words, 36 lessons**: greetings, numbers, family, home, food, colors, days, pronouns, verbs, questions, places, useful phrases
- **6 exercise types**: new-word cards, multiple choice, listening, match the pairs, build the sentence, and type the answer (accents optional, with an on-screen á é í ó ú ñ ¿ ¡ keyboard)
- **Native pronunciation** using the phone's text-to-speech, with a slow mode
- **Pinoy tips**: grammar explained by comparing to Filipino ("tú" vs "usted" is like using "po")
- **74 "Alam mo na!" words**: Spanish words already used in Filipino
- **Practice**: flashcards, quick quiz, tricky-words review (spaced repetition), and a searchable dictionary
- **Gamified**: XP, daily goal, and day streaks
- **App language**: Filipino or English, with an option to show both
- Light and dark mode, works fully **offline**, no account needed

## Tech

- Plain HTML/CSS/JavaScript (no build step) in [`www/`](www)
- [Capacitor 9](https://capacitorjs.com) wraps it as a native Android app
- Plugins: `@capacitor-community/text-to-speech`, `@capacitor/haptics`
- GitHub Actions builds and signs the APK on every push to `main` and publishes it as a release

### Run locally

```bash
npm install          # also copies the Capacitor runtime into www/vendor
npm run serve        # open http://localhost:8080 in a browser (phone-sized window)
```

### Build the APK yourself

Requires JDK 21 and the Android SDK.

```bash
npx cap sync android
cd android && ./gradlew assembleDebug
# -> android/app/build/outputs/apk/debug/app-debug.apk
```

### Add content

All course content is in [`www/js/data/spanish.js`](www/js/data/spanish.js). Each word is
`[spanish, english, filipino, pronunciation, filipinoCognate?]`. Lessons are generated automatically from the word lists. To add another language, add a new course file in the same format and mark it `ready` in `LANGUAGES`.

### Icons

`python scripts/make_icons.py` redraws the source images in `assets/`, and `npx capacitor-assets generate --android` turns them into Android icons and splash screens.
