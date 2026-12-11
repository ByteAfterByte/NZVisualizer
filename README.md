# NZVisualizer

Open-source **audio + MIDI visualizer** web app.

Drop a track, optionally load a MIDI file, pick a look, customize it, and export reactive visuals for social media / releases — for free.

Inspired by tools like VisualizerWave and Akira Player, but fully open source and under your control.

## Features (planned / in progress)

- [x] Project scaffold
- [ ] Load audio (MP3 / WAV)
- [ ] Load MIDI (optional) for note-driven visuals
- [ ] Multiple visualizer modes (bars, waveform, radial, MIDI piano/keys, note paint, particles…)
- [ ] Custom colors, text, artwork
- [ ] Aspect ratios: 16:9, 9:16, 1:1, 4:5
- [ ] Local video export (no server, no watermarks)
- [ ] Save / load projects

## Tech Stack

- **Vite + TypeScript + React**
- Web Audio API (analysis)
- Canvas 2D (primary renderer, fast & flexible)
- Optional WebGL / Three.js later for heavier looks
- MIDI parsing via `@tonejs/midi`

## Getting Started

```bash
npm install
npm run dev
```

Then open the local URL shown in the terminal.

## Roadmap

1. Solid audio engine + basic reactive bars
2. MIDI loading + first note-driven mode
3. More looks + polish
4. Export pipeline
5. Project system + nicer UI

## Contributing

This is a fresh project. Feel free to open issues or PRs.

---

Built with ❤️ for producers who want good visuals without subscriptions.
