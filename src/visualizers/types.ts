import type { ActiveNote } from '../engine/MidiEngine'

export interface VisualizerFrame {
  width: number
  height: number
  frequencyData: Uint8Array
  timeDomainData: Uint8Array
  midiNotes: ActiveNote[]
  isPlaying: boolean
}

export interface Visualizer {
  name: string
  draw(ctx: CanvasRenderingContext2D, frame: VisualizerFrame): void
}
