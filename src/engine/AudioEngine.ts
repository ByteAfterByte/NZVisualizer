export class AudioEngine {
  private audioContext: AudioContext | null = null
  private source: AudioBufferSourceNode | null = null
  private analyser: AnalyserNode | null = null
  private gainNode: GainNode | null = null
  private buffer: AudioBuffer | null = null

  private startTime = 0
  private pausedAt = 0
  private _isPlaying = false

  private frequencyData: Uint8Array = new Uint8Array(0)
  private timeDomainData: Uint8Array = new Uint8Array(0)

  get isPlaying() {
    return this._isPlaying
  }

  private ensureContext() {
    if (!this.audioContext) {
      this.audioContext = new AudioContext()
      this.analyser = this.audioContext.createAnalyser()
      this.analyser.fftSize = 2048
      this.analyser.smoothingTimeConstant = 0.8

      this.gainNode = this.audioContext.createGain()
      this.gainNode.gain.value = 1

      this.analyser.connect(this.gainNode)
      this.gainNode.connect(this.audioContext.destination)

      this.frequencyData = new Uint8Array(this.analyser.frequencyBinCount)
      this.timeDomainData = new Uint8Array(this.analyser.fftSize)
    }
  }

  async loadFile(file: File): Promise<void> {
    this.ensureContext()
    if (!this.audioContext) throw new Error('No AudioContext')

    // Stop any current playback
    this.stop()

    const arrayBuffer = await file.arrayBuffer()
    this.buffer = await this.audioContext.decodeAudioData(arrayBuffer)
    this.pausedAt = 0
  }

  async play(): Promise<void> {
    this.ensureContext()
    if (!this.audioContext || !this.buffer || !this.analyser) return

    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume()
    }

    this.source = this.audioContext.createBufferSource()
    this.source.buffer = this.buffer
    this.source.connect(this.analyser)

    const offset = this.pausedAt
    this.source.start(0, offset)
    this.startTime = this.audioContext.currentTime - offset
    this._isPlaying = true

    this.source.onended = () => {
      if (this._isPlaying) {
        this._isPlaying = false
        this.pausedAt = 0
      }
    }
  }

  pause() {
    if (!this._isPlaying || !this.audioContext) return

    this.pausedAt = this.audioContext.currentTime - this.startTime
    this.source?.stop()
    this.source = null
    this._isPlaying = false
  }

  stop() {
    this.source?.stop()
    this.source = null
    this._isPlaying = false
    this.pausedAt = 0
  }

  getCurrentTime(): number {
    if (!this.audioContext) return 0
    if (this._isPlaying) {
      return this.audioContext.currentTime - this.startTime
    }
    return this.pausedAt
  }

  getAnalyserData() {
    if (this.analyser) {
      this.analyser.getByteFrequencyData(this.frequencyData)
      this.analyser.getByteTimeDomainData(this.timeDomainData)
    }
    return {
      frequencyData: this.frequencyData,
      timeDomainData: this.timeDomainData,
    }
  }

  dispose() {
    this.stop()
    this.audioContext?.close()
    this.audioContext = null
  }
}
