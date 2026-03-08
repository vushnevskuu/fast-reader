# Speed Reader AI

Chrome extension (Manifest V3) for RSVP speed reading with AI features.

## Load unpacked

1. Open `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `speed-reader-ai` folder

## Use

- **Read Selection** / **Read Article** — from popup or **Cmd+Shift+R**
- **Modes**: Word, Phrase (2–3), Flow (6–12 words)
- **TTS** — Web Speech API, toggle in popup
- **AI compress** — optional Groq API, enable in popup, add key in Settings
- **Save Insight** — Obsidian markdown (title, URL, insight)
- **Focus** — blur + dim background when reader is open
- **Smart highlight** — numbers, dates, names, terms
- **Hotkeys**: Space = pause, Esc = close, Cmd+↑/↓ = speed

## Groq API

1. Get free key at [console.groq.com](https://console.groq.com)
2. Popup → Settings (Groq API) → paste key → Save
3. Enable "AI compress" in popup for text compression (20–40%)

## Structure

- `chunkEngine.js` — Flow mode chunks
- `highlightEngine.js` — smart highlight
- `pacingEngine.js` — semantic pacing + cognitive load
- `compressionEngine.js` — Groq API + heuristic fallback
- `obsidianExport.js` — Save Insight
- `ttsEngine.js` — Web Speech API
- `options.html` / `options.js` — Groq API key

## Limits

- Groq API needs key; compression falls back to heuristics without it
- TTS uses system voices
