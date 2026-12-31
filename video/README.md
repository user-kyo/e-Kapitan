# eKapitan promo video

An ~80-second, 16:9 (1920×1080) promotional explainer for eKapitan, built with [Remotion](https://remotion.dev).
Style: "paper to digital" — corkboard and paper notes for the problem, a sunrise reveal, then a dark product promo.

## Run it

```bash
cd video
npm install
npm run dev                      # opens Remotion Studio to preview and edit
npx remotion render EKapitanPromo out/ekapitan-promo.mp4
```

## Change the words

1. Edit the lines in `src/script.json` (one per scene).
2. Re-make the voiceover and captions: `python scripts/voiceover.py` (needs `pip install edge-tts`).
   Scene lengths and caption timing update on their own.

To use a different voice, change `VOICE` in `scripts/voiceover.py` (`en-PH-RosaNeural` or `en-PH-JamesNeural`).

## Use a recorded voice instead

Replace the MP3s in `public/voiceover/` (same file names). The word timings in `src/voiceover.json`
come from the TTS voice, so captions will drift; re-time them by transcribing the recordings
(see the Remotion captions docs) or keep the TTS voice.

## Add music

Put a royalty-free track at `public/music.mp3`, then in Studio set the `music` prop of
`EKapitanPromo` to `"music.mp3"` (or render with `--props='{"music":"music.mp3","musicVolume":0.18}'`).

## Where things are

| Path | What |
|---|---|
| `src/Promo.tsx` | Scene order and transitions |
| `src/scenes/` | One file per scene |
| `src/components/` | Phone, laptop, paper notes, stickers, pills, captions, app screen mockups |
| `src/theme.ts` | Colors and fonts (from the app's design tokens) |
| `src/timing.ts` | Syncs animations to spoken words (`wordAt`) |

The app screens are drawn mockups styled after the real app, not screenshots, so no real resident data
or specific barangay name appears in the video.
