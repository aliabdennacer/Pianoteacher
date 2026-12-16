# Piano Teacher

An Android app that teaches piano from the first note. It reads a USB piano (made for a Casio CT-S1), waits for the right key, tells you what went wrong and keeps track of your progress. It works offline, with no account.

**[Download the APK](../../releases/latest/download/PianoTeacher.apk)**, open it on the tablet and allow the install. New versions install over the old one and keep your progress.

![Playing](docs/play.png)
![Today](docs/today.png)
![Corrections after a run](docs/result.png)

![Paused](docs/pause.png)

(Sample progress shown.)

## Learning to read

![Notes](docs/notes.png)

The Notes section shows every note on the staff above its own key, and lights up as you play. Below it are 13 short chapters (names, treble and bass clef, note lengths, rhythm, legato and staccato, sharps and flats, ledger lines) and five levels of sight reading with a new tune every time.

## Hearing yourself and building speed

![Replay](docs/replay.png)

After a run, "Hear your run" plays back what you did next to the correct version and your first attempt. Speed training repeats some bars and goes 5% faster after every clean pass.

## Pausing

Tap the pause button, tap the falling notes, or press the lowest key on the piano. The same key continues. In time mode you get a count-in first, and the app pauses by itself when you stop playing. Animations, star sounds and automatic pausing can be switched off in Settings.

## Connect the piano

Use a USB **data** cable from the piano's micro-USB port to the tablet. If the cable ends in a large USB-A plug, add a USB-C OTG adapter. Switch the piano on; the dot in the side bar turns green.

## How it is made

- `app/src/main/java`: the Android part. `MidiLink` talks to the piano through Android's own MIDI service.
- `app/src/main/assets/www`: the screens, songs and lessons, stored inside the app. `music.js` holds the music in a short text notation.
- `tools/check.js`: checks every bar, key, lesson and reading chapter before each build.

Sheet music is drawn with [VexFlow](https://vexflow.com) (MIT). Fonts are Figtree and Gabarito (OFL). The classical and traditional tunes are in the public domain; some are simplified.
