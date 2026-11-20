import { areSoundsEnabled } from './soundPreference';

const playSequence = (notes, volume, closeAfter) => {
  if (!areSoundsEnabled()) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    // resume() is called directly from the click handler to satisfy browser autoplay rules.
    context.resume().then(() => {
      const now = context.currentTime;
      notes.forEach(([frequency, offset, duration]) => {
        const startAt = now + offset;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, startAt);
        gain.gain.linearRampToValueAtTime(volume, startAt + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + duration);
      });
      window.setTimeout(() => context.close(), closeAfter);
    }).catch(() => context.close());
  } catch {
    // Audio is optional; browser or device audio restrictions must not block an action.
  }
};

const saveAudio = new Audio(`${import.meta.env.BASE_URL}sounds/guardar-preview.wav?v=2`);
saveAudio.preload = 'auto';
saveAudio.volume = 1;

export const playSaveSound = () => {
  if (!areSoundsEnabled()) return;
  try {
    saveAudio.pause();
    saveAudio.currentTime = 0;
    const playback = saveAudio.play();
    playback?.catch(() => {});
  } catch {
    // Audio is optional; browser or device audio restrictions must not block an action.
  }
};

export const playPaymentSound = () => playSequence([
  [523.25, 0, 0.3],
  [659.25, 0.11, 0.3],
  [783.99, 0.22, 0.3],
  [1046.5, 0.33, 0.3],
], 0.12, 800);
