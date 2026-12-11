import { Midi } from '@tonejs/midi'

export interface ActiveNote {
  midi: number        // 0-127
  name: string        // e.g. "C4"
  velocity: number    // 0-1
  startTime: number
  duration: number
  channel: number
}

export class MidiEngine {
  private midi: Midi | null = null
  private allNotes: ActiveNote[] = []

  async loadFile(file: File): Promise<void> {
    const arrayBuffer = await file.arrayBuffer()
    this.midi = new Midi(arrayBuffer)

    this.allNotes = []
    for (const track of this.midi.tracks) {
      for (const note of track.notes) {
        this.allNotes.push({
          midi: note.midi,
          name: note.name,
          velocity: note.velocity,
          startTime: note.time,
          duration: note.duration,
          channel: track.channel,
        })
      }
    }

    // Sort by start time for efficient lookup later
    this.allNotes.sort((a, b) => a.startTime - b.startTime)
  }

  /** Returns notes that are currently sounding at the given time (in seconds) */
  getActiveNotes(time: number): ActiveNote[] {
    if (!this.midi) return []

    return this.allNotes.filter(
      (n) => time >= n.startTime && time < n.startTime + n.duration
    )
  }

  /** All notes (useful for scrolling piano-roll style visualizers) */
  getAllNotes(): ActiveNote[] {
    return this.allNotes
  }

  get duration(): number {
    return this.midi?.duration ?? 0
  }

  hasMidi(): boolean {
    return this.midi !== null
  }
}
