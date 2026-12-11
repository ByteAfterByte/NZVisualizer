import type { Visualizer, VisualizerFrame } from './types'

export class BarsVisualizer implements Visualizer {
  name = 'Bars'

  // Keep previous heights for smooth animation
  private prevHeights: number[] = []

  draw(ctx: CanvasRenderingContext2D, frame: VisualizerFrame) {
    const { width, height, frequencyData, midiNotes } = frame

    // Clear
    ctx.fillStyle = '#07070a'
    ctx.fillRect(0, 0, width, height)

    // Soft vertical gradient overlay for depth
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height)
    bgGrad.addColorStop(0, 'rgba(20, 20, 35, 0.4)')
    bgGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, width, height)

    if (frequencyData.length === 0) {
      ctx.fillStyle = '#3a3a45'
      ctx.font = '500 15px Inter, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('Load an audio file to see the visualizer', width / 2, height / 2)
      return
    }

    // --- Spectrum bars ---
    const barCount = 72
    const step = Math.floor(frequencyData.length / barCount)
    const gap = 2
    const barWidth = (width - gap * (barCount + 1)) / barCount
    const maxBarHeight = height * 0.68
    const baseY = height * 0.88

    // Ensure prevHeights array is correct size
    if (this.prevHeights.length !== barCount) {
      this.prevHeights = new Array(barCount).fill(0)
    }

    for (let i = 0; i < barCount; i++) {
      // Average a few bins for smoother response
      let sum = 0
      for (let j = 0; j < step; j++) {
        sum += frequencyData[i * step + j] || 0
      }
      const raw = (sum / step) / 255

      // Soft attack / release
      const target = raw * maxBarHeight
      const prev = this.prevHeights[i]
      const smoothed = prev + (target - prev) * (target > prev ? 0.45 : 0.18)
      this.prevHeights[i] = smoothed

      const barHeight = Math.max(2, smoothed)
      const x = gap + i * (barWidth + gap)
      const y = baseY - barHeight

      // Color: deep cyan → violet → magenta across the spectrum
      const t = i / (barCount - 1)
      const hue = 185 + t * 115          // 185 → 300
      const sat = 80 + t * 15
      const light = 55 + raw * 15

      // Main bar
      ctx.fillStyle = `hsla(${hue}, ${sat}%, ${light}%, 0.92)`
      ctx.beginPath()
      ctx.roundRect(x, y, barWidth, barHeight, 3)
      ctx.fill()

      // Soft glow on top of each bar
      if (barHeight > 8) {
        const glowGrad = ctx.createLinearGradient(x, y, x, y + 14)
        glowGrad.addColorStop(0, `hsla(${hue}, 90%, 75%, 0.55)`)
        glowGrad.addColorStop(1, `hsla(${hue}, 80%, 60%, 0)`)
        ctx.fillStyle = glowGrad
        ctx.fillRect(x, y, barWidth, 14)
      }
    }

    // Subtle reflection under the bars
    ctx.save()
    ctx.globalAlpha = 0.18
    ctx.scale(1, -0.35)
    ctx.translate(0, -baseY * 2 - 8)

    for (let i = 0; i < barCount; i++) {
      const barHeight = this.prevHeights[i]
      if (barHeight < 4) continue

      const x = gap + i * (barWidth + gap)
      const y = baseY - barHeight
      const t = i / (barCount - 1)
      const hue = 185 + t * 115

      ctx.fillStyle = `hsla(${hue}, 70%, 55%, 0.7)`
      ctx.beginPath()
      ctx.roundRect(x, y, barWidth, barHeight, 2)
      ctx.fill()
    }
    ctx.restore()

    // Thin baseline
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(0, baseY + 1)
    ctx.lineTo(width, baseY + 1)
    ctx.stroke()

    // --- MIDI note indicators ---
    if (midiNotes.length > 0) {
      for (const note of midiNotes) {
        const minMidi = 21
        const maxMidi = 108
        const t = Math.max(0, Math.min(1, (note.midi - minMidi) / (maxMidi - minMidi)))
        const x = t * width

        const alpha = 0.35 + note.velocity * 0.55
        const size = 6 + note.velocity * 6

        // Soft glow
        const glow = ctx.createRadialGradient(x, 28, 0, x, 28, size * 2.2)
        glow.addColorStop(0, `rgba(255, 230, 140, ${alpha})`)
        glow.addColorStop(1, 'rgba(255, 200, 80, 0)')
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(x, 28, size * 2.2, 0, Math.PI * 2)
        ctx.fill()

        // Core
        ctx.fillStyle = `rgba(255, 235, 160, ${Math.min(1, alpha + 0.2)})`
        ctx.beginPath()
        ctx.arc(x, 28, size * 0.55, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
}
