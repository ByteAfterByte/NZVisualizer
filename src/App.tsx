import { useRef, useState, useEffect, useCallback } from 'react'
import { AudioEngine } from './engine/AudioEngine'
import { MidiEngine } from './engine/MidiEngine'
import { BarsVisualizer } from './visualizers/BarsVisualizer'
import type { Visualizer } from './visualizers/types'

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const audioEngine = useRef<AudioEngine | null>(null)
  const midiEngine = useRef<MidiEngine | null>(null)
  const visualizer = useRef<Visualizer | null>(null)
  const animFrame = useRef<number>(0)

  const [audioName, setAudioName] = useState<string | null>(null)
  const [midiName, setMidiName] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [status, setStatus] = useState('Drop an audio file to begin')

  // Initialize engines once
  useEffect(() => {
    audioEngine.current = new AudioEngine()
    midiEngine.current = new MidiEngine()
    visualizer.current = new BarsVisualizer()

    return () => {
      cancelAnimationFrame(animFrame.current)
      audioEngine.current?.dispose()
    }
  }, [])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const engine = audioEngine.current
    const viz = visualizer.current
    if (!canvas || !engine || !viz) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Keep canvas resolution in sync with display size
    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)
    }

    const { frequencyData, timeDomainData } = engine.getAnalyserData()
    const midiNotes = midiEngine.current?.getActiveNotes(engine.getCurrentTime()) ?? []

    viz.draw(ctx, {
      width: rect.width,
      height: rect.height,
      frequencyData,
      timeDomainData,
      midiNotes,
      isPlaying: engine.isPlaying,
    })

    animFrame.current = requestAnimationFrame(draw)
  }, [])

  useEffect(() => {
    animFrame.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animFrame.current)
  }, [draw])

  const handleAudioFile = async (file: File) => {
    try {
      setStatus('Loading audio…')
      await audioEngine.current?.loadFile(file)
      setAudioName(file.name)
      setStatus(`Loaded: ${file.name}`)
    } catch (err) {
      console.error(err)
      setStatus('Failed to load audio')
    }
  }

  const handleMidiFile = async (file: File) => {
    try {
      setStatus('Loading MIDI…')
      await midiEngine.current?.loadFile(file)
      setMidiName(file.name)
      setStatus(`MIDI loaded: ${file.name}`)
    } catch (err) {
      console.error(err)
      setStatus('Failed to load MIDI')
    }
  }

  const togglePlay = async () => {
    const engine = audioEngine.current
    if (!engine) return

    if (engine.isPlaying) {
      engine.pause()
      setIsPlaying(false)
    } else {
      await engine.play()
      setIsPlaying(true)
    }
  }

  return (
    <div style={styles.app}>
      {/* Top bar */}
      <header style={styles.header}>
        <div style={styles.logo}>NZVisualizer</div>
        <div style={styles.controls}>
          <label style={styles.fileLabel}>
            <button className="secondary" onClick={() => document.getElementById('audio-input')?.click()}>
              {audioName ? 'Change Audio' : 'Add Audio'}
            </button>
            <input
              id="audio-input"
              type="file"
              accept="audio/*,.mp3,.wav,.ogg,.flac"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleAudioFile(file)
              }}
            />
          </label>

          <label style={styles.fileLabel}>
            <button className="secondary" onClick={() => document.getElementById('midi-input')?.click()}>
              {midiName ? 'Change MIDI' : 'Add MIDI'}
            </button>
            <input
              id="midi-input"
              type="file"
              accept=".mid,.midi"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleMidiFile(file)
              }}
            />
          </label>

          <button
            className="primary"
            onClick={togglePlay}
            disabled={!audioName}
            style={{ opacity: audioName ? 1 : 0.5 }}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
        </div>
      </header>

      {/* Main canvas area */}
      <main style={styles.main}>
        <canvas ref={canvasRef} style={styles.canvas} />
      </main>

      {/* Status bar */}
      <footer style={styles.footer}>
        <span>{status}</span>
        {midiName && <span style={{ opacity: 0.6 }}> · MIDI ready</span>}
      </footer>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  app: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    background: '#0a0a0c',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.75rem 1.25rem',
    borderBottom: '1px solid #1a1a1f',
    background: '#0e0e12',
  },
  logo: {
    fontWeight: 700,
    fontSize: '1.1rem',
    letterSpacing: '-0.02em',
  },
  controls: {
    display: 'flex',
    gap: '0.6rem',
    alignItems: 'center',
  },
  fileLabel: {
    display: 'inline-block',
  },
  main: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  canvas: {
    width: '100%',
    height: '100%',
    display: 'block',
  },
  footer: {
    padding: '0.5rem 1.25rem',
    fontSize: '0.8rem',
    color: '#888',
    borderTop: '1px solid #1a1a1f',
    background: '#0e0e12',
  },
}
