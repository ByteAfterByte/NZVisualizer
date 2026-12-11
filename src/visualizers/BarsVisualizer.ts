import type { Visualizer, VisualizerFrame } from './types'

export class BarsVisualizer implements Visualizer {
  name = 'Bars'

  draw(ctx: CanvasRenderingContext2D, frame: VisualizerFrame) {
    const { width, height, frequencyData, midiNotes } = frame

    // Clear with dark background
    ctx.fillStyle = '#0a0a0c'
    ctx.fillRect(0, 0, width, height)

    if (frequencyData.length === 0) {
      // Idle state
      ctx.fillStyle = '#333'
      ctx.font = '16px Inter, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('Load an audio file to see the visualizer', width / 2, height / 2)
      return
    }

    // --- Spectrum bars ---
    const barCount = 64
    const step = Math.floor(frequencyData.length / barCount)
    const barWidth = width / barCount
    const maxBarHeight = height * 0.7

    for (let i = 0; i < barCount; i++) {
      const value = frequencyData[i * step] / 255
      const barHeight = value * maxBarHeight

      // Soft gradient from cyan to magenta
      const hue = 180 + (i / barCount) * 120
      ctx.fillStyle = `hsla(${hue}, 85%, 60%, 0.9)`

      const x = i * barWidth
      const y = height - barHeight - height * 0.08

      // Rounded-ish bars
      ctx.beginPath()
      ctx.roundRect(x + 1, y, barWidth - 2, barHeight, 3)
      ctx.fill()
    }

    // --- MIDI note indicators (simple dots / small bars at the top) ---
    if (midiNotes.length > 0) {
      const noteHeight = 18
      const noteY = 24

      for (const note of midiNotes) {
        // Map MIDI note (21-108 roughly piano range) to x position
        const minMidi = 21
        const maxMidi = 108
        const t = (note.midi - minMidi) / (maxMidi - minMidi)
        const x = t * width

        const alpha = 0.4 + note.velocity * 0.6
        ctx.fillStyle = `rgba(255, 220, 120, ${alpha})`

        ctx.beginPath()
        ctx.roundRect(x - 4, noteY, 8, noteHeight, 2)
        ctx.fill()
      }
    }
  }
}
