/**
 * AudioEngine.js
 *
 * Hidden WebView that runs the Web Audio API for real-time tone synthesis.
 * Zero latency — the AudioContext is already initialised and tones are
 * generated on-the-fly by the JavaScript oscillator engine inside the WebView.
 *
 * Usage:
 *   const audioRef = useRef(null);
 *   <AudioEngine engineRef={audioRef} />
 *
 *   // later:
 *   soundEngine.setRef(audioRef.current);
 *   soundEngine.playTone({ toneFreq: 392, toneVol: 0.5, toneWave: 'sine', delay: 90 });
 *   soundEngine.playNotes([{ f: 523, t: 0, d: 80, v: 0.6 }]);
 */

import { useEffect, useRef } from 'react';
import { WebView } from 'react-native-webview';

// ─── Web Audio HTML ───────────────────────────────────────────────────────────

const AUDIO_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin:0;padding:0;background:black;">
<script>
// Create AudioContext — resume it as soon as possible
var ctx;
try {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
} catch(e) {
  ctx = null;
}

// iOS requires resume() after a user gesture; we fire it on any touch
document.addEventListener('touchstart', function() {
  if (ctx && ctx.state === 'suspended') ctx.resume();
}, { passive: true });

// Also resume on load
if (ctx && ctx.state === 'suspended') {
  ctx.resume().catch(function(){});
}

/**
 * Play a single sine/triangle/square tone with a smooth envelope.
 * freq    — Hz (pitch)
 * vol     — 0–1 (amplitude)
 * durMs   — milliseconds
 * wave    — 'sine' | 'triangle' | 'square' | 'sawtooth'
 */
function playTone(freq, vol, durMs, wave) {
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();

  var dur = Math.max(0.02, durMs / 1000);
  var now = ctx.currentTime;

  var osc  = ctx.createOscillator();
  var gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type            = wave || 'sine';
  osc.frequency.value = freq;

  // Smooth ADSR envelope — prevents audible clicks
  var attack  = Math.min(0.008, dur * 0.1);
  var release = Math.min(0.015, dur * 0.2);

  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(vol, now + attack);
  gain.gain.setValueAtTime(vol, now + dur - release);
  gain.gain.linearRampToValueAtTime(0, now + dur);

  osc.start(now);
  osc.stop(now + dur);
}

/**
 * Play a sequence of notes (landmark cues), scheduled on the audio clock so
 * the rhythm is exact. Each note: f Hz, t start offset ms, d duration ms,
 * v volume 0–1, w waveform, e 'bell' for a struck, ringing envelope.
 */
function playNotes(notes) {
  if (!ctx || !notes || !notes.length) return;
  if (ctx.state === 'suspended') ctx.resume();

  var base = ctx.currentTime + 0.01;
  for (var i = 0; i < notes.length; i++) {
    var n   = notes[i];
    var vol = Math.max(0, Math.min(1, n.v == null ? 0.5 : n.v));
    if (!vol) continue;

    var start = base + Math.max(0, n.t || 0) / 1000;
    var dur   = Math.max(0.02, (n.d || 60) / 1000);
    var osc   = ctx.createOscillator();
    var gain  = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type            = n.w || 'sine';
    osc.frequency.value = n.f || 440;

    gain.gain.setValueAtTime(0, start);
    if (n.e === 'bell') {
      gain.gain.linearRampToValueAtTime(vol, start + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    } else {
      var attack  = Math.min(0.008, dur * 0.1);
      var release = Math.min(0.015, dur * 0.2);
      gain.gain.linearRampToValueAtTime(vol, start + attack);
      gain.gain.setValueAtTime(vol, start + dur - release);
      gain.gain.linearRampToValueAtTime(0, start + dur);
    }
    osc.start(start);
    osc.stop(start + dur + 0.01);
  }
}

// ── Message handler (receives commands from React Native) ─────────────────────
function handleMessage(event) {
  try {
    var data = JSON.parse(event.data);
    if (data.cmd === 'tone') {
      playTone(data.freq, data.vol, data.dur, data.wave);
    } else if (data.cmd === 'notes') {
      playNotes(data.notes);
    } else if (data.cmd === 'resume') {
      if (ctx && ctx.state === 'suspended') ctx.resume();
    }
  } catch(e) {}
}

// React Native WebView fires messages on window (iOS) and document (Android)
window.addEventListener('message',   handleMessage);
document.addEventListener('message', handleMessage);
</script>
</body>
</html>
`;

// ─── Component ────────────────────────────────────────────────────────────────

export default function AudioEngine({ engineRef }) {
  const webviewRef = useRef(null);

  useEffect(() => {
    if (engineRef) engineRef.current = webviewRef.current;
  }, [engineRef]);

  return (
    <WebView
      ref={webviewRef}
      source={{ html: AUDIO_HTML }}
      style={{ width: 0, height: 0, position: 'absolute', opacity: 0 }}
      javaScriptEnabled
      mediaPlaybackRequiresUserAction={false}
      allowsInlineMediaPlayback
      originWhitelist={['*']}
    />
  );
}
