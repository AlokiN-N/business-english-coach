# Emma — Business English Coach

A mobile-first Business English speaking coach built in the style of **Loora** — talking personal teacher **Emma**, instant English grammar feedback and pronunciation practice.

**Live app (GitHub Pages):** https://alokin-n.github.io/business-english-coach/

**Инструкция по установке на iPhone/Android (RU):** [INSTALL_RU.md](INSTALL_RU.md)

- **100% English UI & explanations** — every screen, feedback tip and Emma's spoken replies are in English.
- **Works offline without any API key** — local Whisper speech recognition (`whisper-tiny.en` served from our own site, cached by the PWA for offline use), built-in conversation banks for Classic lessons, Role-plays and Articles, plus local grammar and pronunciation scoring.

## Lesson tab

- **Classic** — personal conversation with Emma on 10 business topics (workday, small talk, hybrid work, career, presentations, clients, AI & tech, travel, leadership, goals). Tap **Start lesson** to begin.
- **Role-play** — 10 workplace scenarios with photo cards (`See all` for the full grid). Each opens a briefing with roles, context, checklist goals and useful vocabulary, then starts a conversation with Emma (`Start role-play`).
- **Read and talk** — 8 Business English articles (`See all` for all covers) with listening, vocabulary meanings & examples and takeaways, followed by **Discuss with Emma**.

## Conversations with Emma

- Talking avatar of Emma with a yellow lesson progress bar, sound toggle, helpful phrases sheet and recorded studio openers for scenarios.
- User bubbles highlight grammar slips in **pink**, and mistakes trigger a blue **"It's better to say:"** bubble with clean, natural English.
- Every corrected turn has an inline **Grammar | Pronunciation** practice card:
  - **Grammar**: corrected sentence, English explanations of each rule and grammar score.
  - **Pronunciation**: loop model pronunciation, listen, tap any word to practise, phoneme hints, word-by-word feedback and microphone scoring.
- Input by **microphone** or **keyboard** at any time.

## Practice tab

The four Loora-style cards:

1. **Unlimited talk** — open conversation with Emma on anything you want, no timer.
2. **Practice pronunciation** — learn the meaning and pronunciation of Business English words with phonemes, examples and microphone practice.
3. **Saved vocabulary** — your bookmarked words and phrases with English meanings and pronunciation practice.
4. **Saved takeaways** — saved takeaways plus automatic review of your **past mistakes** from conversations.

**More practice** (kept inside Practice):

- **Exercises** — all **86 Business English exercises** (multiple choice, fill-in-the-blank, word order, polite rewriting and email writing) with English explanations and model answers.
- **Quizzes** — **6 quiz decks** and all **93 quiz questions** in a browsable question bank, with reading passages and instant English explanations.

## Hybrid offline + optional OpenAI

- **No key needed (default):** Emma uses her local scripts/banks, browser speech synthesis, local grammar checking and on-device Whisper. Everything works without an internet connection once the app and model are cached (the first Whisper use downloads ~40 MB of model weights from this site's own `/models/` folder on GitHub Pages, never from external CDNs).
- **Optional free-form AI:** open **Settings → AI conversation (optional)** and add your own OpenAI API key to enable open-ended chat on **`gpt-6-luna`**. Requests go **only to `https://api.openai.com`** — nowhere else. If OpenAI is unreachable, Emma seamlessly falls back to her built-in offline replies.

## Microphone & speech settings

In **Settings** you can choose:

- **Auto** — fast live browser speech recognition where available, automatically falling back to on-device Whisper (default on iOS and when offline/unsupported).
- **Offline Whisper** — always use local on-device Whisper.
- **Keyboard** — start lessons with the text box visible.

You can also adjust Emma's speaking speed, pick an English voice and toggle cloud OpenAI voice (off by default).

## Install on iPhone (PWA)

1. Open `https://alokin-n.github.io/business-english-coach/` in **Safari**.
2. Tap **Share** → **Add to Home Screen**.
3. Launch from the **Emma English** icon. On first launch tap the mic (and allow microphone access); using Wi-Fi the first time lets Whisper download once, after which speech recognition also works offline.

## Development

```bash
npm install
npm test                                            # Vitest unit tests
VITE_BASE_PATH=/business-english-coach/ npm run build  # Type-check + production PWA build to dist/
npm run preview                                     # Local preview
```
