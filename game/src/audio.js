// LAST LIGHT — small sounds, made with WebAudio and no files: a click, a
// page turn, a gull's chirp, the trade's chime, the lamp catching light.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = AC ? new AC() : null;
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, durMs, type, gain, whenMs = 0) {
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + whenMs / 1000;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + durMs / 1000 + 0.05);
}

// name: 'click' | 'page' | 'chirp' | 'trade' | 'light'
export function playSound(name) {
  if (name === 'click') tone(660, 70, 'square', 0.05);
  else if (name === 'page') tone(320, 120, 'triangle', 0.06);
  else if (name === 'chirp') {
    tone(1180, 90, 'sine', 0.07);
    tone(1560, 110, 'sine', 0.06, 110);
  } else if (name === 'trade') {
    tone(880, 140, 'sine', 0.08);
    tone(1318, 200, 'sine', 0.07, 120);
  } else if (name === 'light') {
    tone(220, 700, 'sine', 0.09);
    tone(440, 700, 'sine', 0.06, 80);
    tone(880, 900, 'sine', 0.05, 200);
  }
}
