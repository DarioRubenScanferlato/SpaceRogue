import { Band, defaultMix, type Mix } from "./band";
import { notesAt, stepSeconds, tempo, type Part } from "./song";

/** What the player chose in Options. It outlives scenes and runs, and no rule reads it. */
export const settings: { on: boolean; mix: Mix; tempo: number } = { on: false, mix: defaultMix(), tempo: tempo.initial };

let playing: { context: AudioContext; band: Band } | undefined;

/**
 * Plays the loop when the music is switched on (T310). Browsers only allow sound after the player
 * has clicked or pressed a key.
 */
export function startMusic(): void {
  if (!settings.on) return;
  if (playing) return void playing.context.resume();
  const context = new AudioContext();
  const band = new Band(context, settings.mix);
  playing = { context, band };
  let step = 0;
  let next = context.currentTime + 0.05;
  // Audio time keeps the parts together. The timer only queues what is due soon.
  setInterval(() => {
    // A hidden tab slows its timers: skip what was missed instead of playing it all at once.
    if (next < context.currentTime) next = context.currentTime + 0.05;
    while (next < context.currentTime + 0.2) {
      for (const note of notesAt(step)) band.play(note, next, settings.tempo);
      next += stepSeconds(settings.tempo);
      step++;
    }
  }, 25);
}

export function setMusic(on: boolean): void {
  settings.on = on;
  if (on) startMusic();
  else void playing?.context.suspend();
}

export function setPart(part: Part, change: Partial<Mix[Part]>): void {
  settings.mix[part] = { ...settings.mix[part], ...change };
  playing?.band.setMix(settings.mix);
}

export function setTempo(beatsPerMinute: number): void {
  settings.tempo = Math.round(Math.min(tempo.max, Math.max(tempo.min, beatsPerMinute)));
}
