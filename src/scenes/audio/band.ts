import { parts, stepSeconds, type Drum, type Note, type Part } from "./song";

export type Mix = Record<Part, { on: boolean; level: number }>;

export const defaultMix = (): Mix => ({
  pad: { on: true, level: 0.7 }, lead: { on: true, level: 0.6 },
  bass: { on: true, level: 0.7 }, drums: { on: true, level: 0.6 },
});

const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** The synthesizers. Works on a live context or an offline one. */
export class Band {
  private readonly channels = {} as Record<Part, GainNode>;
  private readonly noise: AudioBuffer;

  constructor(private readonly context: BaseAudioContext, mix: Mix) {
    const out = context.createDynamicsCompressor();
    out.connect(context.destination);
    for (const part of parts) {
      const channel = context.createGain();
      channel.gain.value = mix[part].on ? mix[part].level : 0;
      channel.connect(out);
      this.channels[part] = channel;
    }
    // An echo on the lead only.
    const delay = context.createDelay(1);
    delay.delayTime.value = 0.375;
    const feedback = context.createGain();
    feedback.gain.value = 0.3;
    this.channels.lead.connect(delay);
    delay.connect(feedback).connect(delay);
    delay.connect(out);
    this.noise = context.createBuffer(1, context.sampleRate / 2, context.sampleRate);
    const samples = this.noise.getChannelData(0);
    // A fixed linear congruential sequence, so every start sounds the same.
    for (let i = 0, state = 1; i < samples.length; i++) {
      state = (state * 48271) % 2147483647;
      samples[i] = state / 1073741824 - 1;
    }
  }

  setMix(mix: Mix): void {
    for (const part of parts) {
      this.channels[part].gain.setTargetAtTime(mix[part].on ? mix[part].level : 0, this.context.currentTime, 0.02);
    }
  }

  play(note: Note, time: number, beatsPerMinute: number): void {
    if (note.part === "drums") return this.drum(note.drum, time);
    const length = note.steps * stepSeconds(beatsPerMinute);
    const frequency = hertz(note.midi);
    if (note.part === "pad") {
      for (const detune of [-7, 7]) this.tone("pad", "sawtooth", frequency, time, length, 0.05, 0.25, 1400, detune);
    } else if (note.part === "lead") {
      this.tone("lead", "square", frequency, time, length, 0.09, 0.01, 2600);
    } else {
      this.tone("bass", "sawtooth", frequency, time, length * 0.9, 0.22, 0.005, 600);
    }
  }

  private tone(part: Part, type: OscillatorType, frequency: number, time: number, length: number,
    peak: number, attack: number, cutoff: number, detune = 0): void {
    const source = this.context.createOscillator();
    source.type = type;
    source.frequency.value = frequency;
    source.detune.value = detune;
    const filter = this.context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    this.envelope(part, source.connect(filter), time, peak, attack, length);
    source.start(time);
    source.stop(time + length + 0.1);
  }

  private envelope(part: Part, from: AudioNode, time: number, peak: number, attack: number, length: number): void {
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + Math.min(attack, length / 2));
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length + 0.05);
    from.connect(gain).connect(this.channels[part]);
  }

  private drum(drum: Drum, time: number): void {
    if (drum === "kick") {
      const source = this.context.createOscillator();
      source.frequency.setValueAtTime(140, time);
      source.frequency.exponentialRampToValueAtTime(45, time + 0.12);
      this.envelope("drums", source, time, 0.7, 0.002, 0.2);
      source.start(time);
      source.stop(time + 0.3);
      return;
    }
    const source = this.context.createBufferSource();
    source.buffer = this.noise;
    const filter = this.context.createBiquadFilter();
    filter.type = drum === "snare" ? "bandpass" : "highpass";
    filter.frequency.value = drum === "snare" ? 1800 : 7000;
    const length = drum === "snare" ? 0.16 : 0.05;
    this.envelope("drums", source.connect(filter), time, drum === "snare" ? 0.45 : 0.18, 0.002, length);
    source.start(time);
    source.stop(time + length + 0.1);
  }
}
