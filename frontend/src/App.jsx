import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Flame,
  Clock,
  CheckCircle2,
  Volume2,
  VolumeX,
  Sparkles,
  BookOpen,
  Brain,
  Coffee,
  Trash2,
  Plus,
  Check,
  Shuffle,
  X,
  Music,
  CloudRain,
  Wind,
  Zap,
  Heart,
  Box,
  Disc,
  Waves
} from 'lucide-react';

const API_BASE = 'http://127.0.0.1:5000/api';

// ============================================================================
// 1. CUSTOM CSS ANIMATIONS (GPU PIXEL HEART, 3D VOXEL CUBE, COBALT WAVE & HOURGLASS)
// ============================================================================
const CUSTOM_WIDGET_STYLES = `
  /* --- THEME 1: GPU-ACCELERATED Y2K PIXEL ART HEARTS (ZERO CPU REPAINTS) --- */
  .y2k-heart-float {
    position: fixed;
    pointer-events: none;
    will-change: transform, opacity;
    animation: y2kHeartPulse var(--beat-dur, 2.6s) infinite ease-in-out;
    animation-delay: var(--beat-delay, 0s);
  }
  @keyframes y2kHeartPulse {
    0%, 100% {
      transform: translate3d(0, 0, 0) scale(1);
    }
    25% {
      transform: translate3d(0, -4px, 0) scale(1.07);
    }
    50% {
      transform: translate3d(0, -2px, 0) scale(0.98);
    }
    75% {
      transform: translate3d(0, -5px, 0) scale(1.04);
    }
  }

  /* --- THEME 2: 3D VOXEL GRASS/DIRT CUBE & XP BAR --- */
  .loader {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    font-family: "Courier New", monospace;
    padding-top: 12px;
  }
  .bounce {
    width: 78px;
    height: 78px;
    animation: bounce 1.2s ease-in-out infinite;
    perspective: 420px;
  }
  .cube {
    position: relative;
    width: 78px;
    height: 78px;
    transform-style: preserve-3d;
    animation: spin 4s linear infinite;
  }
  .face {
    position: absolute;
    width: 78px;
    height: 78px;
    border: 2px solid rgba(0, 0, 0, 0.35);
    box-sizing: border-box;
  }
  .top {
    transform: rotateX(90deg) translateZ(39px);
    background: repeating-conic-gradient(#5fb336 0 25%, #4a972a 0 50%) 0 0 / 20px 20px;
  }
  .bottom {
    transform: rotateX(-90deg) translateZ(39px);
    background: repeating-conic-gradient(#8b5a2b 0 25%, #774a21 0 50%) 0 0 / 20px 20px;
  }
  .front, .back, .left, .right {
    background:
      linear-gradient(#5fb336 0 22%, transparent 22%),
      repeating-conic-gradient(#8b5a2b 0 25%, #774a21 0 50%) 0 0 / 20px 20px;
  }
  .front { transform: translateZ(39px); }
  .back { transform: rotateY(180deg) translateZ(39px); }
  .left { transform: rotateY(-90deg) translateZ(39px); }
  .right { transform: rotateY(90deg) translateZ(39px); }

  .shadow {
    width: 68px;
    height: 12px;
    margin-top: -6px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.55);
    filter: blur(4px);
    animation: shadow 1.2s ease-in-out infinite;
  }

  .bar {
    display: flex;
    gap: 3px;
    padding: 4px;
    background: #1a1a1a;
    border: 3px solid #555;
    box-shadow: inset 0 0 0 2px #000;
  }
  .bar span {
    width: 14px;
    height: 14px;
    background: #2f2f2f;
    animation: fill 3s steps(1) infinite;
  }
  .bar span:nth-child(1) { animation-delay: 0s; }
  .bar span:nth-child(2) { animation-delay: 0.25s; }
  .bar span:nth-child(3) { animation-delay: 0.5s; }
  .bar span:nth-child(4) { animation-delay: 0.75s; }
  .bar span:nth-child(5) { animation-delay: 1s; }
  .bar span:nth-child(6) { animation-delay: 1.25s; }
  .bar span:nth-child(7) { animation-delay: 1.5s; }
  .bar span:nth-child(8) { animation-delay: 1.75s; }
  .bar span:nth-child(9) { animation-delay: 2s; }
  .bar span:nth-child(10) { animation-delay: 2.25s; }

  @keyframes spin {
    from { transform: rotateX(-25deg) rotateY(0deg); }
    to { transform: rotateX(-25deg) rotateY(360deg); }
  }
  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-22px); }
  }
  @keyframes shadow {
    0%, 100% { transform: scale(1); opacity: 0.55; }
    50% { transform: scale(0.7); opacity: 0.25; }
  }
  @keyframes fill {
    0%, 70% {
      background: #6fd23a;
      box-shadow: inset 3px 3px 0 #a8f070, inset -3px -3px 0 #3f8f1a;
    }
    85%, 100% {
      background: #2f2f2f;
      box-shadow: none;
    }
  }

  /* --- DETAILED SVG HOURGLASS (SEAMLESS 180-DEGREE FLIP & MOTION ARCS) --- */
  .hg-motion-thick,
  .hg-motion-medium,
  .hg-motion-thin {
    opacity: 0;
    stroke-dashoffset: 153.94;
  }
  .hg-flipping .hg-motion-thick {
    animation: hgMotionThick 0.72s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  }
  .hg-flipping .hg-motion-medium {
    animation: hgMotionMedium 0.72s cubic-bezier(0.4, 0, 0.2, 1) 0.03s forwards;
  }
  .hg-flipping .hg-motion-thin {
    animation: hgMotionThin 0.72s cubic-bezier(0.4, 0, 0.2, 1) 0.06s forwards;
  }

  @keyframes hgMotionThick {
    0% {
      opacity: 0;
      stroke-dashoffset: 153.94;
      transform: rotate(0deg);
    }
    45% {
      opacity: 0.95;
      stroke-dashoffset: 112;
    }
    100% {
      opacity: 0;
      stroke-dashoffset: 72;
      transform: rotate(180deg);
    }
  }
  @keyframes hgMotionMedium {
    0% {
      opacity: 0;
      stroke-dashoffset: 153.94;
      transform: rotate(90deg);
    }
    45% {
      opacity: 0.8;
      stroke-dashoffset: 120;
    }
    100% {
      opacity: 0;
      stroke-dashoffset: 84;
      transform: rotate(270deg);
    }
  }
  @keyframes hgMotionThin {
    0% {
      opacity: 0;
      stroke-dashoffset: 153.94;
      transform: rotate(180deg);
    }
    45% {
      opacity: 0.65;
      stroke-dashoffset: 128;
    }
    100% {
      opacity: 0;
      stroke-dashoffset: 96;
      transform: rotate(360deg);
    }
  }

  .hg-sand-grain-left {
    animation: hgGrainTrickleLeft 1.05s linear infinite;
  }
  .hg-sand-grain-right {
    animation: hgGrainTrickleRight 1.25s linear infinite 0.4s;
  }
  .hg-sand-drop {
    animation: hgSandDrop 0.85s linear infinite;
  }
  .hg-sparkle-twinkle {
    animation: hgSparkleTwinkle 1.4s ease-in-out infinite;
  }

  @keyframes hgGrainTrickleLeft {
    0% { stroke-dashoffset: 0; opacity: 0.95; }
    100% { stroke-dashoffset: -16; opacity: 0.25; }
  }
  @keyframes hgGrainTrickleRight {
    0% { stroke-dashoffset: 0; opacity: 0.9; }
    100% { stroke-dashoffset: -16; opacity: 0.2; }
  }
  @keyframes hgSandDrop {
    0% { stroke-dashoffset: 0; opacity: 1; }
    100% { stroke-dashoffset: -18; opacity: 0.45; }
  }
  @keyframes hgSparkleTwinkle {
    0%, 100% { opacity: 0.25; transform: scale(0.85); }
    50% { opacity: 1; transform: scale(1.2); }
  }

  /* --- THEME 3: COBALT GLASS FULL-SCREEN MORPHING BLUE WAVE --- */
  .cobalt-wave-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    fill: none;
    overflow: visible;
  }
  .cobalt-wave-blur {
    filter: blur(40px);
  }
  .cobalt-wave-path {
    d: path("M0,25 C150,110 150,-60 300,25");
    stroke: #38bdf8;
    stroke-width: 50;
    stroke-linecap: round;
    animation: cobaltWaveAnimate 4s ease-in-out infinite;
  }
  .cobalt-wave-path-secondary {
    d: path("M0,55 C140,-45 160,120 300,55");
    stroke: #1e90ff;
    stroke-width: 44;
    stroke-linecap: round;
    animation: cobaltWaveAnimateAlt 5.5s ease-in-out infinite;
  }
  @keyframes cobaltWaveAnimate {
    0%, 100% {
      stroke: #38bdf8;
      d: path("M0,25 C150,110 150,-60 300,25");
    }
    50% {
      stroke: #1e90ff;
      d: path("M0,25 C160,-50 140,110 300,25");
    }
  }
  @keyframes cobaltWaveAnimateAlt {
    0%, 100% {
      stroke: #0284c7;
      d: path("M0,55 C140,-45 160,120 300,55");
    }
    50% {
      stroke: #60a5fa;
      d: path("M0,55 C155,115 145,-55 300,55");
    }
  }
`;

// Exact 11-row x 13-col matrix for the Y2K Pixel Heart
const PIXEL_HEART_GRID = [
  [0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 0, 0],
  [0, 1, 2, 2, 2, 1, 0, 1, 2, 2, 2, 1, 0],
  [1, 2, 2, 3, 3, 2, 1, 2, 3, 3, 2, 2, 1],
  [1, 2, 3, 3, 3, 3, 2, 3, 3, 3, 3, 2, 1],
  [1, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 1],
  [0, 1, 2, 3, 3, 3, 3, 3, 3, 3, 2, 1, 0],
  [0, 0, 1, 2, 3, 3, 3, 3, 3, 2, 1, 0, 0],
  [0, 0, 0, 1, 2, 3, 3, 3, 2, 1, 0, 0, 0],
  [0, 0, 0, 0, 1, 2, 3, 2, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]
];

// Scattered fixed viewport positions & varying sizes (36px to 88px) for GPU SVG Pixel Hearts
const Y2K_FLOATING_HEARTS = [
  { id: 'h1', top: '6%', left: '5%', size: 84, dur: '2.5s', delay: '0s', opacity: 0.88 },
  { id: 'h2', top: '14%', right: '6%', size: 68, dur: '2.9s', delay: '0.4s', opacity: 0.84 },
  { id: 'h3', top: '31%', left: '3%', size: 44, dur: '2.2s', delay: '0.8s', opacity: 0.76 },
  { id: 'h4', top: '43%', right: '4%', size: 88, dur: '2.8s', delay: '0.2s', opacity: 0.88 },
  { id: 'h5', top: '59%', left: '6%', size: 74, dur: '2.6s', delay: '1.1s', opacity: 0.85 },
  { id: 'h6', top: '71%', right: '8%', size: 46, dur: '2.1s', delay: '0.6s', opacity: 0.76 },
  { id: 'h7', top: '84%', left: '4%', size: 62, dur: '3.0s', delay: '0.3s', opacity: 0.82 },
  { id: 'h8', top: '88%', right: '5%', size: 80, dur: '2.7s', delay: '0.9s', opacity: 0.86 },
  { id: 'h9', top: '21%', left: '15%', size: 36, dur: '2.4s', delay: '1.3s', opacity: 0.68 }
];

function PixelHeartSvg({ size }) {
  const height = Math.round((size * 11) / 13);
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 13 11"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {PIXEL_HEART_GRID.map((row, y) =>
        row.map((cell, x) => {
          if (cell === 0) return null;
          const fill = cell === 1 ? '#ff6b81' : cell === 2 ? '#f1a1b4' : '#ffeaea';
          return <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />;
        })
      )}
    </svg>
  );
}

// ============================================================================
// 2. THREE AESTHETIC THEMES
// ============================================================================
const THEMES = {
  pastel: {
    id: 'pastel',
    name: 'Y2K Pastel Pixel',
    subtitle: 'Sky Blue & Pastel Pink Beating Hearts UI',
    bgGradient: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 35%, #fce7f3 72%, #fbcfe8 100%)',
    cardBg: 'rgba(255, 255, 255, 0.88)',
    cardBorder: '#f472b6',
    windowBarBg: 'linear-gradient(90deg, rgba(186, 230, 253, 0.92) 0%, rgba(251, 207, 232, 0.92) 100%)',
    subtleBg: 'rgba(224, 242, 254, 0.72)',
    textPrimary: '#1e1b4b',
    textSecondary: '#475569',
    textMuted: '#64748b',
    accentPrimary: '#0284c7',
    accentSecondary: '#ec4899',
    accentSoft: 'rgba(244, 114, 182, 0.16)',
    accentText: '#ffffff',
    badgeBg: '#bae6fd',
    badgeText: '#0369a1',
    shadow: '4px 4px 0px rgba(244, 114, 182, 0.32)',
    fontFamily: 'inherit',
    hgGlassFill: 'rgba(186, 230, 253, 0.62)',
    hgCapFill: '#ff6b81',
    hgCapRim: '#38bdf8',
    hgSandFocus: '#fb7185',
    hgSandBreak: '#38bdf8',
    hgSandLine: '#f43f5e',
    hgMotionStroke: '#ffffff',
    hgGlow: '0 0 20px rgba(255, 107, 129, 0.50)'
  },
  voxel: {
    id: 'voxel',
    name: 'Voxel Meadow',
    subtitle: 'Cozy Earthy Grass & Oak Craft UI',
    bgGradient: 'radial-gradient(circle at top, #26352c 0%, #1e2923 55%, #141c17 100%)',
    cardBg: '#252a27',
    cardBorder: '#8b5a2b',
    windowBarBg: 'linear-gradient(90deg, #2d3e33 0%, #3d2b1a 100%)',
    subtleBg: '#1b201d',
    textPrimary: '#f1f8e9',
    textSecondary: '#c5e1a5',
    textMuted: '#94a889',
    accentPrimary: '#5fb336',
    accentSecondary: '#d97706',
    accentSoft: 'rgba(95, 179, 54, 0.20)',
    accentText: '#0f170a',
    badgeBg: 'rgba(111, 210, 58, 0.22)',
    badgeText: '#a8f070',
    shadow: '4px 4px 0px #0f1310',
    fontFamily: '"Courier New", Courier, monospace',
    hgGlassFill: 'rgba(168, 240, 112, 0.24)',
    hgCapFill: '#4a972a',
    hgCapRim: '#8b5a2b',
    hgSandFocus: '#f59e0b',
    hgSandBreak: '#6fd23a',
    hgSandLine: '#fcd34d',
    hgMotionStroke: '#a8f070',
    hgGlow: '0 0 22px rgba(111, 210, 58, 0.48)'
  },
  cobalt: {
    id: 'cobalt',
    name: 'Cobalt Glass',
    subtitle: 'Full-Screen Glowing Blue Wave & Frosted Glass UI',
    bgGradient: '#070b14',
    cardBg: 'rgba(30, 36, 51, 0.70)',
    cardBorder: 'rgba(148, 163, 184, 0.35)',
    windowBarBg: 'rgba(30, 41, 59, 0.55)',
    subtleBg: 'rgba(15, 23, 42, 0.55)',
    textPrimary: '#ffffff',
    textSecondary: '#cbd5e1',
    textMuted: '#94a3b8',
    accentPrimary: '#38bdf8',
    accentSecondary: '#60a5fa',
    accentSoft: 'rgba(56, 189, 248, 0.18)',
    accentText: '#070b14',
    badgeBg: 'rgba(30, 144, 255, 0.22)',
    badgeText: '#7dd3fc',
    shadow: '0 20px 35px -10px rgba(2, 132, 199, 0.30)',
    fontFamily: 'inherit',
    hgGlassFill: 'rgba(56, 189, 248, 0.26)',
    hgCapFill: '#0284c7',
    hgCapRim: '#7dd3fc',
    hgSandFocus: '#38bdf8',
    hgSandBreak: '#818cf8',
    hgSandLine: '#bae6fd',
    hgMotionStroke: '#7dd3fc',
    hgGlow: '0 0 26px rgba(56, 189, 248, 0.68)'
  }
};

// ============================================================================
// 3. TIMER PRESETS, STUDY TECHNIQUES, BREAK ACTIVITIES & BUILT-IN TRACKS
// ============================================================================
const TIMER_PRESETS = [
  {
    id: 'pomodoro',
    label: 'Pomodoro (25/5)',
    focus: 25,
    break: 5,
    desc: 'Classic 25-minute focus sprint followed by a 5-minute reset'
  },
  {
    id: 'deep-work',
    label: 'Deep Work (50/10)',
    focus: 50,
    break: 10,
    desc: 'Extended 50-minute concentration block for heavy problem solving'
  },
  {
    id: '52-17',
    label: '52/17 Rule',
    focus: 52,
    break: 17,
    desc: 'High-output 52-minute study sprint paired with 17 minutes of rest'
  },
  {
    id: 'custom',
    label: 'Custom',
    focus: 30,
    break: 5,
    desc: 'Set your own custom study and break intervals'
  }
];

const STUDY_TECHNIQUES = [
  {
    id: 'active-recall',
    name: 'Active Recall',
    tag: 'Memory Testing',
    summary: 'Close your reviewer and retrieve key concepts from memory before re-reading.',
    steps: [
      'Read one section or slide deck once for big-picture understanding.',
      'Hide your notes and write or speak every definition and formula you remember.',
      'Check your notes to highlight gaps and test yourself again on missed items.'
    ]
  },
  {
    id: 'feynman',
    name: 'Feynman Method',
    tag: 'Deep Clarity',
    summary: 'Explain complex engineering or theory topics in plain, simple language.',
    steps: [
      'Write the topic title at the top of a blank sheet of paper.',
      'Explain how it works as if teaching a classmate with zero background.',
      'Wherever you get stuck or use vague jargon, revisit the source and simplify.'
    ]
  },
  {
    id: 'blurting',
    name: 'Blurting Method',
    tag: 'Exam Prep',
    summary: 'Rapidly dump everything you know about a chapter under a short timer.',
    steps: [
      'Review a chapter outline for 3 minutes, then close the material.',
      'Set a 5-minute timer and jot down every keyword, diagram, and equation.',
      'Compare against your reviewer in a different pen color to spot weak areas.'
    ]
  }
];

const BREAK_ACTIVITIES = [
  {
    category: 'Eye & Posture Reset',
    duration: '2 mins',
    title: '20-20-20 Vision & Shoulder Roll',
    detail: 'Look at something 20 feet away for 20 seconds, blink slowly, and roll your shoulders back 10 times to release screen tension.'
  },
  {
    category: 'Hydration Boost',
    duration: '3 mins',
    title: 'Drink a Full Glass of Water',
    detail: 'Step away from your desk, refill your water bottle, and hydrate—even mild dehydration lowers working memory during review.'
  },
  {
    category: 'Mental Unwind',
    duration: '5 mins',
    title: 'Window Sunlight & Deep Breathing',
    detail: 'Stand near a window without checking social media. Inhale for 4 seconds, hold for 4, and exhale slowly for 6 seconds.'
  },
  {
    category: 'Light Movement',
    duration: '4 mins',
    title: 'Walk & Wrist Stretch',
    detail: 'Walk around your room and gently stretch your wrists and fingers before jumping into your next hourglass sprint.'
  }
];

const MUSIC_TRACKS = [
  { id: 'midnight-rhodes', name: 'Midnight Rhodes', mood: 'Warm electric piano chords • 72 BPM' },
  { id: 'cloud-piano', name: 'Cloud Piano', mood: 'Gentle ambient felt keys • 64 BPM' },
  { id: 'starlight-pad', name: 'Starlight Synth', mood: 'Floating lo-fi harmonic pad • 60 BPM' }
];

// ============================================================================
// 4. BUILT-IN WEB AUDIO STUDY SYNTHESIZER & AMBIENT SOUNDSCAPE ENGINE
// ============================================================================
class BuiltInStudyAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.ambientGain = null;
    this.musicTimer = null;
    this.ambientNodes = {};
    this.isMuted = false;
  }

  ensureContext() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.isMuted ? 0 : 1;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.18;
        this.musicGain.connect(this.masterGain);

        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 0.25;
        this.ambientGain.connect(this.masterGain);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return true;
    } catch {
      return false;
    }
  }

  playChord(freqs, durationSec, waveType = 'sine') {
    if (!this.ensureContext() || !this.ctx || !this.musicGain) return;
    try {
      const now = this.ctx.currentTime;
      freqs.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = waveType;
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(950, now);

        const peak = 0.16 / Math.max(1, freqs.length);
        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(peak, now + 0.35);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(this.musicGain);

        osc.start(now);
        osc.stop(now + durationSec + 0.05);
      });
    } catch {}
  }

  startMusic(trackId, volume = 0.65) {
    this.stopMusic();
    if (!this.ensureContext()) return;
    this.setMusicVolume(volume);

    const progressions = {
      'midnight-rhodes': {
        wave: 'triangle',
        intervalMs: 3300,
        chords: [
          [174.61, 220.0, 261.63, 329.63],
          [164.81, 196.0, 246.94, 293.66],
          [146.83, 174.61, 220.0, 261.63],
          [130.81, 196.0, 246.94, 329.63]
        ]
      },
      'cloud-piano': {
        wave: 'sine',
        intervalMs: 3750,
        chords: [
          [261.63, 329.63, 392.0],
          [220.0, 261.63, 329.63],
          [174.61, 220.0, 261.63],
          [196.0, 246.94, 293.66]
        ]
      },
      'starlight-pad': {
        wave: 'sine',
        intervalMs: 4200,
        chords: [
          [196.0, 293.66, 369.99, 440.0],
          [164.81, 246.94, 329.63, 392.0],
          [146.83, 220.0, 293.66, 349.23],
          [196.0, 246.94, 329.63, 392.0]
        ]
      }
    };

    const preset = progressions[trackId] || progressions['midnight-rhodes'];
    let step = 0;

    const triggerNext = () => {
      this.playChord(preset.chords[step % preset.chords.length], preset.intervalMs / 1000, preset.wave);
      step += 1;
    };

    triggerNext();
    this.musicTimer = setInterval(triggerNext, preset.intervalMs);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  setMusicVolume(volume) {
    if (!this.musicGain || !this.ctx) return;
    try {
      this.musicGain.gain.setTargetAtTime(Math.max(0, volume) * 0.3, this.ctx.currentTime, 0.08);
    } catch {}
  }

  startAmbient(id, volume = 0.5) {
    this.stopAmbient(id);
    if (!this.ensureContext() || !this.ctx || !this.ambientGain) return;

    try {
      const bufferSize = this.ctx.sampleRate * 3;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (id === 'brown' || id === 'hearth') {
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= id === 'hearth' ? 2.8 : 3.2;
        } else {
          data[i] = white * 0.35;
        }
      }

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = this.ctx.createBiquadFilter();
      if (id === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.value = 1100;
        filter.Q.value = 0.6;
      } else if (id === 'cafe') {
        filter.type = 'lowpass';
        filter.frequency.value = 520;
      } else if (id === 'hearth') {
        filter.type = 'lowpass';
        filter.frequency.value = 340;
      } else {
        filter.type = 'lowpass';
        filter.frequency.value = 260;
      }

      const gainNode = this.ctx.createGain();
      gainNode.gain.value = Math.max(0, volume) * 0.45;

      source.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.ambientGain);
      source.start();

      this.ambientNodes[id] = { source, gainNode };
    } catch {}
  }

  stopAmbient(id) {
    const node = this.ambientNodes[id];
    if (!node) return;
    try {
      node.source.stop();
      node.source.disconnect();
      node.gainNode.disconnect();
    } catch {}
    delete this.ambientNodes[id];
  }

  setAmbientVolume(id, volume) {
    const node = this.ambientNodes[id];
    if (!node || !this.ctx) return;
    try {
      node.gainNode.gain.setTargetAtTime(Math.max(0, volume) * 0.45, this.ctx.currentTime, 0.08);
    } catch {}
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (!this.masterGain || !this.ctx) return;
    try {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.05);
    } catch {}
  }

  playCompletionChime() {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    try {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const now = this.ctx.currentTime + idx * 0.16;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.95);
      });
    } catch {}
  }

  stopAll() {
    this.stopMusic();
    Object.keys(this.ambientNodes).forEach((id) => this.stopAmbient(id));
  }
}

// ============================================================================
// 5. THEME-TAILORED SVG HOURGLASS (REAL-TIME DRAIN + SEAMLESS 180-DEGREE FLIP)
// ============================================================================
function SandHourglass({
  remainingRatio,
  isRunning,
  flipRotation,
  animateFlip,
  flipCount,
  onFlip,
  onFlipTransitionEnd,
  phase,
  themeId,
  theme
}) {
  const uid = React.useId().replace(/:/g, '');
  const topClipId = `sand-mound-top-${uid}`;
  const bottomClipId = `sand-mound-bottom-${uid}`;
  const cobaltGlowId = `cobalt-sand-glow-${uid}`;

  const clampedRemaining = Math.max(0, Math.min(1, remainingRatio));
  const elapsedRatio = 1 - clampedRemaining;

  const sandColor = phase === 'focus' ? theme.hgSandFocus : theme.hgSandBreak;
  const sandStreamColor = theme.hgSandLine;

  const topSurfaceY = 2.039 + elapsedRatio * 12.6;
  const topCenterDip = isRunning && clampedRemaining > 0.02 ? 1.15 : 0;

  const bottomSurfaceY = 31.5 - elapsedRatio * 12.6;
  const bottomPeakLift = isRunning && elapsedRatio > 0.02 && elapsedRatio < 0.98 ? 1.35 : 0;
  const streamEndY = Math.max(18.5, bottomSurfaceY - bottomPeakLift * 0.4);

  return (
    <button
      type="button"
      onClick={onFlip}
      title="Click hourglass to flip & invert sand"
      className={`relative inline-flex items-center justify-center select-none cursor-pointer group focus:outline-none ${
        animateFlip ? 'hg-flipping' : ''
      }`}
      style={{
        filter: isRunning || animateFlip ? `drop-shadow(${theme.hgGlow})` : 'none',
        transition: 'filter 0.35s ease'
      }}
    >
      <svg
        aria-label="Theme-tailored animated hourglass timer"
        role="img"
        height="156"
        width="156"
        viewBox="0 0 56 56"
        className="overflow-visible transition-transform duration-200 group-hover:scale-105"
      >
        <defs>
          <clipPath id={topClipId}>
            <path d="M 14.613 13.087 C 15.814 12.059 19.3 8.039 20.3 6.539 C 21.5 4.789 21.5 2.039 21.5 2.039 L 3 2.039 C 3 2.039 3 4.789 4.2 6.539 C 5.2 8.039 8.686 12.059 9.887 13.087 C 11 14.039 12.25 14.039 12.25 14.039 C 12.25 14.039 13.5 14.039 14.613 13.087 Z" />
          </clipPath>
          <clipPath id={bottomClipId}>
            <path d="M 14.613 20.452 C 15.814 21.48 19.3 25.5 20.3 27 C 21.5 28.75 21.5 31.5 21.5 31.5 L 3 31.5 C 3 31.5 3 28.75 4.2 27 C 5.2 25.5 8.686 21.48 9.887 20.452 C 11 19.5 12.25 19.5 12.25 19.5 C 12.25 19.5 13.5 19.5 14.613 20.452 Z" />
          </clipPath>
          <filter id={cobaltGlowId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="0.85" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g transform="translate(2,2)">
          <g
            key={flipCount}
            transform="rotate(-90,26,26)"
            strokeLinecap="round"
            strokeDasharray="153.94 153.94"
            stroke={theme.hgMotionStroke}
            fill="none"
          >
            <circle r="24.5" cy="26" cx="26" strokeWidth="2.2" className="hg-motion-thick" />
            <circle r="24.5" cy="26" cx="26" strokeWidth="1.5" className="hg-motion-medium" />
            <circle r="24.5" cy="26" cx="26" strokeWidth="0.9" className="hg-motion-thin" />
          </g>

          <g transform="translate(13.75,9.25)">
            <g
              onTransitionEnd={onFlipTransitionEnd}
              style={{
                transformOrigin: '12.25px 16.75px',
                transform: `rotate(${flipRotation}deg)`,
                transition: animateFlip
                  ? 'transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)'
                  : 'none'
              }}
            >
              <path
                d="M 1.5 2 L 23 2 C 23 2 22.5 8.5 19 12 C 16 15.5 13.5 13.5 13.5 16.75 C 13.5 20 16 18 19 21.5 C 22.5 25 23 31.5 23 31.5 L 1.5 31.5 C 1.5 31.5 2 25 5.5 21.5 C 8.5 18 11 20 11 16.75 C 11 13.5 8.5 15.5 5.5 12 C 2 8.5 1.5 2 1.5 2 Z"
                fill={theme.hgGlassFill}
                stroke={themeId === 'cobalt' ? 'rgba(125, 211, 252, 0.45)' : 'none'}
                strokeWidth={themeId === 'cobalt' ? '0.45' : '0'}
              />

              <g
                strokeLinecap={themeId === 'voxel' ? 'square' : 'round'}
                stroke={sandColor}
                filter={themeId === 'cobalt' ? `url(#${cobaltGlowId})` : undefined}
              >
                {isRunning && clampedRemaining > 0 && (
                  <>
                    <line
                      y1="15.2"
                      x1="12"
                      y2="20.8"
                      x2="12"
                      strokeDasharray={themeId === 'voxel' ? '0.75 3.6' : '0.45 4.2'}
                      strokeWidth={themeId === 'voxel' ? '0.95' : '0.85'}
                      className="hg-sand-grain-left"
                    />
                    <line
                      y1="16.0"
                      x1="12.5"
                      y2="21.6"
                      x2="12.5"
                      strokeDasharray={themeId === 'voxel' ? '0.75 3.9' : '0.45 4.5'}
                      strokeWidth={themeId === 'voxel' ? '0.95' : '0.85'}
                      className="hg-sand-grain-right"
                    />
                    <line
                      y1="14.6"
                      x1="12.25"
                      y2={streamEndY}
                      x2="12.25"
                      strokeWidth={themeId === 'cobalt' ? '1.25' : '1.05'}
                      stroke={sandStreamColor}
                    />
                    <line
                      y1="15.2"
                      x1="12.25"
                      y2={streamEndY}
                      x2="12.25"
                      strokeDasharray="1.1 2.4"
                      strokeWidth="0.7"
                      stroke="#ffffff"
                      className="hg-sand-drop"
                    />
                  </>
                )}

                <g strokeWidth="0" fill={sandColor}>
                  <g clipPath={`url(#${topClipId})`}>
                    {clampedRemaining > 0.005 && (
                      <path
                        d={`M 2 ${topSurfaceY} Q 12.25 ${topSurfaceY + topCenterDip} 22.5 ${topSurfaceY} L 22.5 15.2 L 2 15.2 Z`}
                      />
                    )}
                  </g>
                  <g clipPath={`url(#${bottomClipId})`}>
                    {elapsedRatio > 0.005 && (
                      <path
                        d={`M 2 31.6 L 2 ${bottomSurfaceY} Q 12.25 ${bottomSurfaceY - bottomPeakLift} 22.5 ${bottomSurfaceY} L 22.5 31.6 Z`}
                      />
                    )}
                  </g>
                </g>

                {isRunning && clampedRemaining > 0.03 && (
                  <g strokeWidth="0">
                    {themeId === 'pastel' && (
                      <>
                        <rect
                          x="9.2"
                          y={Math.min(29.5, bottomSurfaceY - 0.8)}
                          width="0.9"
                          height="0.9"
                          fill="#ffffff"
                          className="hg-sparkle-twinkle"
                        />
                        <rect
                          x="14.5"
                          y={Math.min(29.8, bottomSurfaceY - 0.4)}
                          width="0.8"
                          height="0.8"
                          fill="#ffeaea"
                          className="hg-sparkle-twinkle"
                        />
                      </>
                    )}
                    {themeId === 'voxel' && (
                      <>
                        <rect
                          x="10.4"
                          y={Math.min(29.2, bottomSurfaceY - 1.2)}
                          width="1.1"
                          height="1.1"
                          fill="#fcd34d"
                        />
                        <rect
                          x="13.2"
                          y={Math.min(29.6, bottomSurfaceY - 0.7)}
                          width="1.0"
                          height="1.0"
                          fill="#fef08a"
                        />
                      </>
                    )}
                    {themeId === 'cobalt' && (
                      <circle
                        cx="12.25"
                        cy={Math.max(19.0, bottomSurfaceY - 0.6)}
                        r="1.1"
                        fill="#e0f2fe"
                        className="hg-sparkle-twinkle"
                      />
                    )}
                  </g>
                )}
              </g>

              <g strokeWidth="1.6" strokeLinecap="round" opacity="0.78" fill="none">
                <path
                  d="M 19.437 3.421 C 19.437 3.421 19.671 6.454 17.914 8.846 C 16.157 11.238 14.5 11.5 14.5 11.5"
                  stroke="#ffffff"
                />
                <path
                  transform="rotate(180,12.25,16.75)"
                  d="M 19.437 3.421 C 19.437 3.421 19.671 6.454 17.914 8.846 C 16.157 11.238 14.5 11.5 14.5 11.5"
                  stroke="rgba(255,255,255,0.35)"
                />
              </g>

              {themeId === 'voxel' ? (
                <>
                  <rect height="2.2" width="24.5" y="0" x="0" fill="#8b5a2b" />
                  <rect height="0.9" width="24.5" y="0" x="0" fill="#5fb336" />
                  <rect height="1.1" width="19.5" y="1.1" x="2.5" fill="#a8f070" />

                  <rect height="2.2" width="24.5" y="31.3" x="0" fill="#8b5a2b" />
                  <rect height="0.9" width="24.5" y="32.6" x="0" fill="#4a972a" />
                  <rect height="1.1" width="19.5" y="31.3" x="2.5" fill="#a8f070" />
                </>
              ) : (
                <>
                  <rect height="2" width="24.5" rx="0.6" fill={theme.hgCapFill} />
                  <rect
                    height="1"
                    width="19.5"
                    y="0.5"
                    x="2.5"
                    ry="0.5"
                    rx="0.5"
                    fill={theme.hgCapRim}
                  />
                  <rect height="2" width="24.5" y="31.5" rx="0.6" fill={theme.hgCapFill} />
                  <rect
                    height="1"
                    width="19.5"
                    y="32"
                    x="2.5"
                    ry="0.5"
                    rx="0.5"
                    fill={theme.hgCapRim}
                  />
                </>
              )}
            </g>
          </g>
        </g>
      </svg>
    </button>
  );
}

// ============================================================================
// 6. THEME CARD WRAPPER (FROSTED GLASS FOR COBALT & GPU-LIGHT FOR Y2K)
// ============================================================================
function ThemeCard({ themeId, theme, children, className = '', as = 'section' }) {
  const Component = as;

  if (themeId === 'cobalt') {
    return (
      <Component className="relative drop-shadow-xl overflow-hidden rounded-2xl bg-slate-600/60 p-[1.5px] transition-all duration-300">
        <div
          className={`relative z-[1] rounded-[15px] bg-[#1e2433]/70 backdrop-blur-xl text-white ${className}`}
        >
          {children}
        </div>
        <div className="absolute w-56 h-48 bg-white/30 blur-[50px] -left-1/4 -top-1/2 pointer-events-none" />
      </Component>
    );
  }

  return (
    <Component
      className={`rounded-2xl border-2 transition-colors duration-300 ${className}`}
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.cardBorder,
        boxShadow: theme.shadow,
        fontFamily: theme.fontFamily
      }}
    >
      {children}
    </Component>
  );
}

// ============================================================================
// 7. MAIN APPLICATION COMPONENT (CENTERED VERTICAL SINGLE-COLUMN LAYOUT)
// ============================================================================
export default function App() {
  // --- Theme State ('pastel' | 'voxel' | 'cobalt') synced with Flask + SQLite ---
  const [themeId, setThemeId] = useState(() => {
    try {
      const saved = localStorage.getItem('fs_theme_v4');
      if (saved === 'voxel' || saved === 'cobalt' || saved === 'pastel') return saved;
      return 'pastel';
    } catch {
      return 'pastel';
    }
  });
  const theme = THEMES[themeId];

  useEffect(() => {
    try {
      localStorage.setItem('fs_theme_v4', themeId);
    } catch {}
  }, [themeId]);

  const handleThemeChange = (nextThemeId) => {
    setThemeId(nextThemeId);
    const backendThemeKey = nextThemeId === 'pastel' ? 'y2k' : nextThemeId;
    fetch(`${API_BASE}/theme`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theme: backendThemeKey })
    }).catch(() => {});
  };

  // --- Timer State ---
  const [selectedPresetId, setSelectedPresetId] = useState('pomodoro');
  const [customFocusMin, setCustomFocusMin] = useState(30);
  const [customBreakMin, setCustomBreakMin] = useState(5);
  const [phase, setPhase] = useState('focus'); // 'focus' | 'break'
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  // Seamless 180-degree hourglass flip state
  const [flipRotation, setFlipRotation] = useState(0);
  const [animateFlip, setAnimateFlip] = useState(false);
  const [flipCount, setFlipCount] = useState(0);
  const flipCommittedRef = useRef(false);

  // --- Focus Streak & Stats State (synced with Flask + SQLite) ---
  const [stats, setStats] = useState(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    return {
      currentStreak: 0,
      bestStreak: 0,
      todayDate: todayKey,
      todayMinutes: 0,
      completedSessions: 0
    };
  });

  // --- Study Techniques State ---
  const [activeTechniqueId, setActiveTechniqueId] = useState('active-recall');

  // --- Break Activity Modal State ---
  const [breakModalOpen, setBreakModalOpen] = useState(false);
  const [breakIndex, setBreakIndex] = useState(0);

  // --- Brain Dump Scratchpad State (synced with Flask + SQLite) ---
  const [brainDumpInput, setBrainDumpInput] = useState('');
  const [brainDumpItems, setBrainDumpItems] = useState([]);

  // Load initial state from Flask + SQLite on mount
  useEffect(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    fetch(`${API_BASE}/dashboard`)
      .then((res) => res.json())
      .then((data) => {
        if (data.theme) {
          const mappedTheme = data.theme === 'y2k' ? 'pastel' : data.theme;
          if (THEMES[mappedTheme]) setThemeId(mappedTheme);
        }
        setStats({
          currentStreak: data.currentStreak ?? 0,
          bestStreak: data.bestStreak ?? 0,
          todayDate: todayKey,
          todayMinutes: data.todayMinutes ?? 0,
          completedSessions: data.todaySessions ?? 0
        });
        if (Array.isArray(data.notes)) {
          setBrainDumpItems(data.notes.map((n) => ({ id: n.id, text: n.content, done: false })));
        }
      })
      .catch(() => console.warn('Flask backend offline — running locally'));
  }, []);

  // --- Built-in Calm Music & Ambient Soundscape State ---
  const audioEngineRef = useRef(null);
  if (!audioEngineRef.current) {
    audioEngineRef.current = new BuiltInStudyAudioEngine();
  }

  const [selectedTrackId, setSelectedTrackId] = useState('midnight-rhodes');
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(65);
  const [isAudioMuted, setIsAudioMuted] = useState(false);

  const [ambientLayers, setAmbientLayers] = useState({
    rain: { active: false, volume: 60, label: 'Soft Rain', icon: CloudRain },
    cafe: { active: false, volume: 50, label: 'Warm Café', icon: Coffee },
    brown: { active: false, volume: 50, label: 'Brown Noise', icon: Wind },
    hearth: { active: false, volume: 45, label: 'Cozy Hearth', icon: Flame }
  });

  useEffect(() => {
    return () => {
      audioEngineRef.current?.stopAll();
    };
  }, []);

  const handleToggleMusic = () => {
    if (isMusicPlaying) {
      audioEngineRef.current?.stopMusic();
      setIsMusicPlaying(false);
    } else {
      if (isAudioMuted) {
        setIsAudioMuted(false);
        audioEngineRef.current?.setMuted(false);
      }
      audioEngineRef.current?.startMusic(selectedTrackId, musicVolume / 100);
      setIsMusicPlaying(true);
    }
  };

  const handleSelectMusicTrack = (trackId) => {
    setSelectedTrackId(trackId);
    if (isMusicPlaying) {
      audioEngineRef.current?.startMusic(trackId, musicVolume / 100);
    }
  };

  const handleMusicVolumeChange = (val) => {
    const num = Number(val);
    setMusicVolume(num);
    if (isMusicPlaying) {
      audioEngineRef.current?.setMusicVolume(num / 100);
    }
  };

  const toggleAmbientLayer = (id) => {
    setAmbientLayers((prev) => {
      const nextActive = !prev[id].active;
      if (nextActive) {
        if (isAudioMuted) {
          setIsAudioMuted(false);
          audioEngineRef.current?.setMuted(false);
        }
        audioEngineRef.current?.startAmbient(id, prev[id].volume / 100);
      } else {
        audioEngineRef.current?.stopAmbient(id);
      }
      return {
        ...prev,
        [id]: { ...prev[id], active: nextActive }
      };
    });
  };

  const handleAmbientVolumeChange = (id, val) => {
    const num = Number(val);
    setAmbientLayers((prev) => {
      if (prev[id].active) {
        audioEngineRef.current?.setAmbientVolume(id, num / 100);
      }
      return {
        ...prev,
        [id]: { ...prev[id], volume: num }
      };
    });
  };

  // --- Timer Helpers ---
  const getPhaseDurationSeconds = useCallback(
    (targetPhase = phase, presetId = selectedPresetId, cFocus = customFocusMin, cBreak = customBreakMin) => {
      if (presetId === 'custom') {
        const mins = targetPhase === 'focus' ? Math.max(1, Number(cFocus) || 25) : Math.max(1, Number(cBreak) || 5);
        return mins * 60;
      }
      const found = TIMER_PRESETS.find((p) => p.id === presetId) || TIMER_PRESETS[0];
      return (targetPhase === 'focus' ? found.focus : found.break) * 60;
    },
    [phase, selectedPresetId, customFocusMin, customBreakMin]
  );

  const handleTimerComplete = useCallback(
    (completedPhase = phase) => {
      audioEngineRef.current?.playCompletionChime();
      const todayKey = new Date().toISOString().slice(0, 10);

      if (completedPhase === 'focus') {
        const earnedMinutes = Math.round(getPhaseDurationSeconds('focus') / 60);
        const currentPreset = TIMER_PRESETS.find((p) => p.id === selectedPresetId) || TIMER_PRESETS[0];

        setStats((prev) => {
          const isNewDay = prev.todayDate !== todayKey;
          const nextStreak =
            prev.todayMinutes === 0 || isNewDay ? Math.max(1, prev.currentStreak + (isNewDay ? 1 : 0)) : prev.currentStreak;
          return {
            currentStreak: nextStreak,
            bestStreak: Math.max(prev.bestStreak, nextStreak),
            todayDate: todayKey,
            todayMinutes: (isNewDay ? 0 : prev.todayMinutes) + earnedMinutes,
            completedSessions: prev.completedSessions + 1
          };
        });

        fetch(`${API_BASE}/sessions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ presetName: currentPreset.label, minutes: earnedMinutes })
        })
          .then((res) => res.json())
          .then((data) => {
            setStats({
              currentStreak: data.currentStreak ?? 1,
              bestStreak: data.bestStreak ?? 1,
              todayDate: todayKey,
              todayMinutes: data.todayMinutes ?? earnedMinutes,
              completedSessions: data.todaySessions ?? 1
            });
          })
          .catch(() => {});

        setBreakIndex((prev) => (prev + 1) % BREAK_ACTIVITIES.length);
        setBreakModalOpen(true);
        setPhase('break');
        setSecondsLeft(getPhaseDurationSeconds('break'));
        setIsRunning(false);
      } else {
        setPhase('focus');
        setSecondsLeft(getPhaseDurationSeconds('focus'));
        setIsRunning(false);
      }
    },
    [phase, selectedPresetId, getPhaseDurationSeconds]
  );

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimeout(() => handleTimerComplete(phase), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, phase, handleTimerComplete]);

  useEffect(() => {
    const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const secs = String(secondsLeft % 60).padStart(2, '0');
    document.title = isRunning
      ? `${mins}:${secs} (${phase === 'focus' ? 'Focus' : 'Break'}) • Focus Studio`
      : 'Focus Studio — Study & Focus Companion';
  }, [secondsLeft, isRunning, phase]);

  const handleSelectPreset = (presetId) => {
    setSelectedPresetId(presetId);
    setIsRunning(false);
    setPhase('focus');
    setSecondsLeft(getPhaseDurationSeconds('focus', presetId, customFocusMin, customBreakMin));
  };

  const handleCustomTimeChange = (type, value) => {
    const clamped = Math.max(1, Math.min(180, Number(value) || 1));
    if (type === 'focus') {
      setCustomFocusMin(clamped);
      if (selectedPresetId === 'custom' && phase === 'focus' && !isRunning) {
        setSecondsLeft(clamped * 60);
      }
    } else {
      setCustomBreakMin(clamped);
      if (selectedPresetId === 'custom' && phase === 'break' && !isRunning) {
        setSecondsLeft(clamped * 60);
      }
    }
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setAnimateFlip(false);
    setFlipRotation(0);
    setSecondsLeft(getPhaseDurationSeconds(phase));
  };

  const commitHourglassFlip = useCallback(() => {
    if (flipCommittedRef.current) return;
    flipCommittedRef.current = true;

    const total = getPhaseDurationSeconds(phase);
    setSecondsLeft((prev) => {
      if (prev >= total || prev <= 0) return total;
      return Math.max(1, total - prev);
    });
    setAnimateFlip(false);
    setFlipRotation(0);
  }, [getPhaseDurationSeconds, phase]);

  const handleFlipHourglass = () => {
    if (animateFlip) return;
    flipCommittedRef.current = false;
    setFlipCount((c) => c + 1);
    setAnimateFlip(true);
    setFlipRotation(180);
  };

  useEffect(() => {
    if (!animateFlip) return;
    const fallbackTimer = setTimeout(() => {
      commitHourglassFlip();
    }, 730);
    return () => clearTimeout(fallbackTimer);
  }, [animateFlip, commitHourglassFlip]);

  const handleSwitchPhase = () => {
    setIsRunning(false);
    setAnimateFlip(false);
    setFlipRotation(0);
    const nextPhase = phase === 'focus' ? 'break' : 'focus';
    setPhase(nextPhase);
    setSecondsLeft(getPhaseDurationSeconds(nextPhase));
  };

  const handleAddBrainDump = (e) => {
    e.preventDefault();
    const trimmed = brainDumpInput.trim();
    if (!trimmed) return;
    setBrainDumpInput('');

    const tempId = Date.now();
    setBrainDumpItems((prev) => [{ id: tempId, text: trimmed, done: false }, ...prev]);

    fetch(`${API_BASE}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: trimmed })
    })
      .then((res) => res.json())
      .then((saved) => {
        if (saved.id) {
          setBrainDumpItems((prev) =>
            prev.map((it) => (it.id === tempId ? { ...it, id: saved.id } : it))
          );
        }
      })
      .catch(() => {});
  };

  const handleDeleteBrainDump = (id) => {
    setBrainDumpItems((prev) => prev.filter((it) => it.id !== id));
    fetch(`${API_BASE}/notes/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  const handleClearAllBrainDump = () => {
    const currentItems = [...brainDumpItems];
    setBrainDumpItems([]);
    currentItems.forEach((it) => {
      fetch(`${API_BASE}/notes/${it.id}`, { method: 'DELETE' }).catch(() => {});
    });
  };

  // --- Computed Progress Values ---
  const totalSeconds = getPhaseDurationSeconds(phase);
  const remainingRatio = totalSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / totalSeconds)) : 0;
  const elapsedRatio = 1 - remainingRatio;

  const formattedMinutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const formattedSeconds = String(secondsLeft % 60).padStart(2, '0');

  const activeTechnique = STUDY_TECHNIQUES.find((t) => t.id === activeTechniqueId) || STUDY_TECHNIQUES[0];
  const currentBreak = BREAK_ACTIVITIES[breakIndex % BREAK_ACTIVITIES.length];

  return (
    <div
      className="min-h-screen w-full transition-all duration-500 py-8 relative overflow-x-hidden"
      style={{
        background: theme.bgGradient,
        color: theme.textPrimary,
        fontFamily: theme.fontFamily
      }}
    >
      <style>{CUSTOM_WIDGET_STYLES}</style>

      {/* FULL-VIEWPORT FIXED PULSING PIXEL HEARTS BACKGROUND */}
      {themeId === 'pastel' && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          {Y2K_FLOATING_HEARTS.map((item) => (
            <div
              key={item.id}
              className="y2k-heart-float"
              style={{
                top: item.top,
                left: item.left,
                right: item.right,
                opacity: item.opacity,
                '--beat-dur': item.dur,
                '--beat-delay': item.delay
              }}
            >
              <PixelHeartSvg size={item.size} />
            </div>
          ))}
        </div>
      )}

      {/* FULL-VIEWPORT FIXED MORPHING BLUE WAVE BACKGROUND (COBALT GLASS THEME) */}
      {themeId === 'cobalt' && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(30, 144, 255, 0.22) 0%, rgba(2, 132, 199, 0.08) 45%, transparent 75%)'
            }}
          />

          <svg className="cobalt-wave-svg" viewBox="0 0 300 100" preserveAspectRatio="none">
            <path className="cobalt-wave-path" d="M0,25 C150,110 150,-60 300,25">
              <animate
                attributeName="d"
                dur="4s"
                repeatCount="indefinite"
                values="M0,25 C150,110 150,-60 300,25; M0,25 C160,-50 140,110 300,25; M0,25 C150,110 150,-60 300,25"
              />
              <animate
                attributeName="stroke"
                dur="4s"
                repeatCount="indefinite"
                values="#38bdf8;#1e90ff;#38bdf8"
              />
            </path>
            <path className="cobalt-wave-path-secondary" d="M0,55 C140,-45 160,120 300,55">
              <animate
                attributeName="d"
                dur="5.5s"
                repeatCount="indefinite"
                values="M0,55 C140,-45 160,120 300,55; M0,55 C155,115 145,-55 300,55; M0,55 C140,-45 160,120 300,55"
              />
              <animate
                attributeName="stroke"
                dur="5.5s"
                repeatCount="indefinite"
                values="#0284c7;#60a5fa;#0284c7"
              />
            </path>
          </svg>

          <svg
            className="cobalt-wave-svg cobalt-wave-blur"
            viewBox="0 0 300 100"
            preserveAspectRatio="none"
          >
            <path className="cobalt-wave-path" d="M0,25 C150,110 150,-60 300,25">
              <animate
                attributeName="d"
                dur="4s"
                repeatCount="indefinite"
                values="M0,25 C150,110 150,-60 300,25; M0,25 C160,-50 140,110 300,25; M0,25 C150,110 150,-60 300,25"
              />
              <animate
                attributeName="stroke"
                dur="4s"
                repeatCount="indefinite"
                values="#38bdf8;#1e90ff;#38bdf8"
              />
            </path>
            <path className="cobalt-wave-path-secondary" d="M0,55 C140,-45 160,120 300,55">
              <animate
                attributeName="d"
                dur="5.5s"
                repeatCount="indefinite"
                values="M0,55 C140,-45 160,120 300,55; M0,55 C155,115 145,-55 300,55; M0,55 C140,-45 160,120 300,55"
              />
              <animate
                attributeName="stroke"
                dur="5.5s"
                repeatCount="indefinite"
                values="#0284c7;#60a5fa;#0284c7"
              />
            </path>
          </svg>
        </div>
      )}

      {/* CENTERED NON-FULLSCREEN SINGLE COLUMN (max-w-[580px] mx-auto) */}
      <div className="relative z-10 max-w-[580px] mx-auto px-5 flex flex-col gap-6">
        {/* 1. HEADER & THEME SWITCHER CARD */}
        <ThemeCard as="header" themeId={themeId} theme={theme} className="overflow-hidden">
          <div
            className="px-4 py-2 border-b flex items-center justify-between text-[11px] font-bold"
            style={{
              background: theme.windowBarBg,
              borderColor: theme.cardBorder
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full border"
                style={{
                  backgroundColor:
                    themeId === 'pastel' ? '#fb7185' : themeId === 'voxel' ? '#5fb336' : '#38bdf8',
                  borderColor: theme.cardBorder
                }}
              />
              <span
                className="w-2.5 h-2.5 rounded-full border"
                style={{
                  backgroundColor:
                    themeId === 'pastel' ? '#38bdf8' : themeId === 'voxel' ? '#eab308' : '#1e90ff',
                  borderColor: theme.cardBorder
                }}
              />
              <span className="uppercase tracking-wider">
                {themeId === 'pastel'
                  ? 'focus_studio.exe'
                  : themeId === 'voxel'
                  ? 'focus_studio.jar'
                  : 'focus_studio.glass'}
              </span>
            </div>
            <span className="opacity-80 truncate ml-2">{theme.subtitle}</span>
          </div>

          <div className="p-5 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: theme.accentPrimary,
                  borderColor: theme.cardBorder,
                  color: theme.accentText
                }}
              >
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">Focus Studio</h1>
                <p className="text-xs" style={{ color: theme.textSecondary }}>
                  Calm vertical study workspace • Hourglass & built-in audio
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleThemeChange('pastel')}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer"
                style={{
                  backgroundColor: themeId === 'pastel' ? '#f472b6' : theme.subtleBg,
                  color: themeId === 'pastel' ? '#ffffff' : theme.textPrimary,
                  borderColor: themeId === 'pastel' ? '#be185d' : theme.cardBorder
                }}
              >
                <Heart className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Y2K Pastel Pixel</span>
              </button>

              <button
                onClick={() => handleThemeChange('voxel')}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer"
                style={{
                  backgroundColor: themeId === 'voxel' ? '#5fb336' : theme.subtleBg,
                  color: themeId === 'voxel' ? '#0f170a' : theme.textPrimary,
                  borderColor: themeId === 'voxel' ? '#a8f070' : theme.cardBorder
                }}
              >
                <Box className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Voxel Meadow</span>
              </button>

              <button
                onClick={() => handleThemeChange('cobalt')}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer"
                style={{
                  backgroundColor: themeId === 'cobalt' ? '#38bdf8' : theme.subtleBg,
                  color: themeId === 'cobalt' ? '#070b14' : theme.textPrimary,
                  borderColor: themeId === 'cobalt' ? '#7dd3fc' : theme.cardBorder
                }}
              >
                <Waves className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Cobalt Glass</span>
              </button>
            </div>
          </div>
        </ThemeCard>

        {/* 2. ANIMATED VOXEL COMPANION CARD (SHOWN FOR VOXEL MEADOW ONLY) */}
        {themeId === 'voxel' && (
          <ThemeCard themeId={themeId} theme={theme} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-lg border"
                style={{
                  backgroundColor: theme.badgeBg,
                  borderColor: theme.cardBorder,
                  color: theme.badgeText
                }}
              >
                Voxel Companion
              </span>
              <span className="text-xs font-bold" style={{ color: theme.textSecondary }}>
                {isRunning ? 'Farming Study XP...' : 'Idle in Meadow'}
              </span>
            </div>

            <div
              className="rounded-xl border-2 py-4 px-3 flex flex-col items-center justify-center min-h-[205px]"
              style={{
                backgroundColor: '#161b18',
                borderColor: theme.cardBorder
              }}
            >
              <div className="loader">
                <div className="bounce">
                  <div className="cube">
                    <div className="face top" />
                    <div className="face bottom" />
                    <div className="face front" />
                    <div className="face back" />
                    <div className="face left" />
                    <div className="face right" />
                  </div>
                </div>

                <div className="shadow" />

                <div className="bar">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>

                <p
                  style={{
                    margin: 0,
                    color: '#fff',
                    fontSize: '15px',
                    letterSpacing: '2px',
                    textShadow: '2px 2px 0 #3f3f3f'
                  }}
                >
                  {isRunning ? 'Farming XP...' : 'Loading...'}
                </p>
              </div>
            </div>
          </ThemeCard>
        )}

        {/* 3. DETAILED SVG HOURGLASS TIMER CARD */}
        <ThemeCard
          themeId={themeId}
          theme={theme}
          className="p-5 sm:p-6 flex flex-col items-center text-center"
        >
          <button
            onClick={handleSwitchPhase}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider border cursor-pointer mb-4"
            style={{
              backgroundColor: phase === 'focus' ? theme.badgeBg : theme.accentSoft,
              color: phase === 'focus' ? theme.badgeText : theme.accentSecondary,
              borderColor: theme.cardBorder
            }}
            title="Click to switch between Focus and Break"
          >
            <span
              className="w-2.5 h-2.5 rounded-full animate-pulse"
              style={{
                backgroundColor: phase === 'focus' ? theme.accentPrimary : theme.accentSecondary
              }}
            />
            <span>{phase === 'focus' ? 'Focus Sprint' : 'Break Time'}</span>
          </button>

          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {TIMER_PRESETS.map((preset) => {
              const active = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset.id)}
                  className="px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? theme.accentPrimary : theme.subtleBg,
                    color: active ? theme.accentText : theme.textPrimary,
                    borderColor: active ? theme.accentPrimary : theme.cardBorder
                  }}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {selectedPresetId === 'custom' && (
            <div
              className="w-full mb-4 p-3 rounded-xl border flex flex-wrap items-center justify-center gap-4 text-xs"
              style={{ backgroundColor: theme.subtleBg, borderColor: theme.cardBorder }}
            >
              <label className="flex items-center gap-2 font-bold">
                <span>Focus (mins):</span>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={customFocusMin}
                  onChange={(e) => handleCustomTimeChange('focus', e.target.value)}
                  className="w-16 px-2 py-1 rounded-lg border text-center font-extrabold outline-none"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary
                  }}
                />
              </label>
              <label className="flex items-center gap-2 font-bold">
                <span>Break (mins):</span>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={customBreakMin}
                  onChange={(e) => handleCustomTimeChange('break', e.target.value)}
                  className="w-16 px-2 py-1 rounded-lg border text-center font-extrabold outline-none"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary
                  }}
                />
              </label>
            </div>
          )}

          <div className="my-1">
            <SandHourglass
              remainingRatio={remainingRatio}
              isRunning={isRunning}
              flipRotation={flipRotation}
              animateFlip={animateFlip}
              flipCount={flipCount}
              onFlip={handleFlipHourglass}
              onFlipTransitionEnd={(e) => {
                if (e.propertyName === 'transform' && animateFlip) {
                  commitHourglassFlip();
                }
              }}
              phase={phase}
              themeId={themeId}
              theme={theme}
            />
          </div>

          <div className="mt-2 mb-5 flex flex-col items-center">
            <span
              className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-lg border mb-1.5"
              style={{
                backgroundColor: theme.subtleBg,
                borderColor: theme.cardBorder,
                color: theme.textSecondary
              }}
            >
              {animateFlip
                ? 'Flipping Hourglass...'
                : isRunning
                ? phase === 'focus'
                  ? 'Sand Flowing — Stay Locked In'
                  : 'Rest Timer Running'
                : 'Hourglass Paused'}
            </span>

            <div className="text-5xl font-black tracking-tight tabular-nums">
              {formattedMinutes}:{formattedSeconds}
            </div>

            <p className="text-xs mt-1" style={{ color: theme.textSecondary }}>
              {TIMER_PRESETS.find((p) => p.id === selectedPresetId)?.desc}
            </p>

            <div
              className="w-56 h-2.5 rounded-full border overflow-hidden mt-3 p-0.5"
              style={{ backgroundColor: theme.subtleBg, borderColor: theme.cardBorder }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round(elapsedRatio * 100)}%`,
                  backgroundColor: phase === 'focus' ? theme.accentPrimary : theme.accentSecondary
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              onClick={() => setIsRunning((r) => !r)}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-extrabold text-sm border transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: phase === 'focus' ? theme.accentPrimary : theme.accentSecondary,
                borderColor: theme.cardBorder,
                color: theme.accentText
              }}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
            </button>

            <button
              onClick={handleFlipHourglass}
              disabled={animateFlip}
              className="flex items-center gap-1.5 px-4 py-3 rounded-xl font-extrabold text-sm border transition-transform active:scale-95 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: theme.accentSoft,
                borderColor: theme.cardBorder,
                color: theme.accentSecondary
              }}
            >
              <RotateCcw className={`w-4 h-4 ${animateFlip ? 'animate-spin' : ''}`} />
              <span>Flip Glass</span>
            </button>

            <button
              onClick={handleResetTimer}
              className="flex items-center gap-1.5 px-4 py-3 rounded-xl font-bold text-sm border transition-colors cursor-pointer"
              style={{
                backgroundColor: theme.subtleBg,
                borderColor: theme.cardBorder,
                color: theme.textPrimary
              }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>

          <div
            className="w-full mt-5 pt-3.5 border-t flex items-center justify-between gap-2 text-xs"
            style={{ borderColor: theme.cardBorder, color: theme.textMuted }}
          >
            <span>Test end-of-session flow:</span>
            <button
              onClick={() => handleTimerComplete('focus')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-extrabold border transition-all cursor-pointer"
              style={{
                backgroundColor: theme.accentSoft,
                borderColor: theme.cardBorder,
                color: theme.accentSecondary
              }}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Simulate Complete (+1 Session)</span>
            </button>
          </div>
        </ThemeCard>

        {/* 4. BUILT-IN CALM MUSIC & AMBIENT SOUNDSCAPE MIXER */}
        <ThemeCard themeId={themeId} theme={theme} className="p-5">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2.5">
              <div
                className="p-2 rounded-xl border"
                style={{
                  backgroundColor: theme.badgeBg,
                  borderColor: theme.cardBorder,
                  color: theme.badgeText
                }}
              >
                <Music className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-extrabold">Calm Music & Soundscape</h2>
                <p className="text-xs" style={{ color: theme.textMuted }}>
                  Built-in study music + layerable ambient audio
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                const next = !isAudioMuted;
                setIsAudioMuted(next);
                audioEngineRef.current?.setMuted(next);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer"
              style={{
                backgroundColor: isAudioMuted ? theme.accentSoft : theme.subtleBg,
                borderColor: theme.cardBorder,
                color: isAudioMuted ? theme.accentSecondary : theme.textPrimary
              }}
            >
              {isAudioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isAudioMuted ? 'Muted' : 'Mute All'}</span>
            </button>
          </div>

          <div
            className="p-4 rounded-xl border mb-4"
            style={{ backgroundColor: theme.subtleBg, borderColor: theme.cardBorder }}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 min-w-0">
                <Disc
                  className={`w-4 h-4 shrink-0 ${isMusicPlaying ? 'animate-spin' : ''}`}
                  style={{ color: theme.accentSecondary }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">
                    {MUSIC_TRACKS.find((t) => t.id === selectedTrackId)?.name}
                  </div>
                  <div className="text-[11px]" style={{ color: theme.textMuted }}>
                    {MUSIC_TRACKS.find((t) => t.id === selectedTrackId)?.mood}
                  </div>
                </div>
              </div>

              <button
                onClick={handleToggleMusic}
                className="px-4 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 shrink-0 cursor-pointer"
                style={{
                  backgroundColor: isMusicPlaying ? theme.accentSecondary : theme.accentPrimary,
                  borderColor: theme.cardBorder,
                  color: theme.accentText
                }}
              >
                {isMusicPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isMusicPlaying ? 'Pause Music' : 'Play Music'}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-3">
              {MUSIC_TRACKS.map((track) => {
                const active = track.id === selectedTrackId;
                return (
                  <button
                    key={track.id}
                    onClick={() => handleSelectMusicTrack(track.id)}
                    className="px-2.5 py-2 rounded-xl text-[11px] font-extrabold border text-center transition-all cursor-pointer truncate"
                    style={{
                      backgroundColor: active ? theme.accentPrimary : theme.cardBg,
                      color: active ? theme.accentText : theme.textPrimary,
                      borderColor: active ? theme.accentPrimary : theme.cardBorder
                    }}
                  >
                    {track.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 text-xs" style={{ color: theme.textSecondary }}>
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span className="font-bold text-[11px]">Music Vol</span>
              <input
                type="range"
                min="0"
                max="100"
                value={musicVolume}
                onChange={(e) => handleMusicVolumeChange(e.target.value)}
                className="flex-1 h-1.5 rounded-lg cursor-pointer"
                style={{ accentColor: theme.accentSecondary }}
              />
              <span className="w-8 text-right font-extrabold text-[11px] tabular-nums">{musicVolume}%</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: theme.textMuted }}>
              Ambient Layers (Mix with Music)
            </div>

            {Object.entries(ambientLayers).map(([id, layer]) => {
              const IconComp = layer.icon;
              return (
                <div
                  key={id}
                  className="px-3 py-2.5 rounded-xl border flex items-center gap-3"
                  style={{
                    backgroundColor: theme.subtleBg,
                    borderColor: layer.active ? theme.accentPrimary : theme.cardBorder
                  }}
                >
                  <button
                    onClick={() => toggleAmbientLayer(id)}
                    className="w-32 px-2.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer"
                    style={{
                      backgroundColor: layer.active ? theme.accentPrimary : theme.cardBg,
                      color: layer.active ? theme.accentText : theme.textPrimary
                    }}
                  >
                    <IconComp className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{layer.label}</span>
                  </button>

                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={layer.volume}
                    onChange={(e) => handleAmbientVolumeChange(id, e.target.value)}
                    className="flex-1 h-1.5 rounded-lg cursor-pointer"
                    style={{ accentColor: theme.accentPrimary }}
                  />
                  <span
                    className="text-[11px] font-extrabold w-8 text-right tabular-nums"
                    style={{ color: theme.textMuted }}
                  >
                    {layer.volume}%
                  </span>
                </div>
              );
            })}
          </div>
        </ThemeCard>

        {/* 5. FOCUS STREAK & STATS CARD */}
        <ThemeCard themeId={themeId} theme={theme} className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider" style={{ color: theme.textSecondary }}>
              Focus Streak & Progress
            </h2>
            <span className="text-xs font-bold" style={{ color: theme.textMuted }}>
              Best Streak: {stats.bestStreak}d
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div
              className="p-3 rounded-xl border"
              style={{ backgroundColor: theme.subtleBg, borderColor: theme.cardBorder }}
            >
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold" style={{ color: theme.textMuted }}>
                <Flame className="w-3.5 h-3.5" style={{ color: theme.accentSecondary }} />
                <span>Current Streak</span>
              </div>
              <div className="text-xl font-black mt-1">{stats.currentStreak}d</div>
            </div>

            <div
              className="p-3 rounded-xl border"
              style={{ backgroundColor: theme.subtleBg, borderColor: theme.cardBorder }}
            >
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold" style={{ color: theme.textMuted }}>
                <CheckCircle2 className="w-3.5 h-3.5" style={{ color: theme.accentPrimary }} />
                <span>Best Streak</span>
              </div>
              <div className="text-xl font-black mt-1">{stats.bestStreak}d</div>
            </div>

            <div
              className="p-3 rounded-xl border"
              style={{ backgroundColor: theme.subtleBg, borderColor: theme.cardBorder }}
            >
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold" style={{ color: theme.textMuted }}>
                <Clock className="w-3.5 h-3.5" style={{ color: theme.accentPrimary }} />
                <span>Today</span>
              </div>
              <div className="text-xl font-black mt-1">{stats.todayMinutes}m</div>
            </div>
          </div>
        </ThemeCard>

        {/* 6. STUDY TECHNIQUES GUIDE CARD */}
        <ThemeCard themeId={themeId} theme={theme} className="p-5">
          <div className="flex items-center gap-2.5 mb-3.5">
            <div
              className="p-2 rounded-xl border"
              style={{
                backgroundColor: theme.badgeBg,
                borderColor: theme.cardBorder,
                color: theme.badgeText
              }}
            >
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold">Study Techniques Guide</h2>
              <p className="text-xs" style={{ color: theme.textMuted }}>
                Actionable methods for faster retention while reviewing
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-3.5">
            {STUDY_TECHNIQUES.map((tech) => {
              const selected = tech.id === activeTechniqueId;
              return (
                <button
                  key={tech.id}
                  onClick={() => setActiveTechniqueId(tech.id)}
                  className="p-2.5 rounded-xl border text-left transition-all cursor-pointer"
                  style={{
                    backgroundColor: selected ? theme.accentPrimary : theme.subtleBg,
                    color: selected ? theme.accentText : theme.textPrimary,
                    borderColor: selected ? theme.accentPrimary : theme.cardBorder
                  }}
                >
                  <div className="text-xs font-extrabold leading-tight">{tech.name}</div>
                  <div
                    className="text-[10px] mt-0.5 opacity-85"
                    style={{ color: selected ? theme.accentText : theme.textMuted }}
                  >
                    {tech.tag}
                  </div>
                </button>
              );
            })}
          </div>

          <div
            className="rounded-xl p-4 border"
            style={{ backgroundColor: theme.subtleBg, borderColor: theme.cardBorder }}
          >
            <p className="text-xs font-semibold mb-2.5" style={{ color: theme.textSecondary }}>
              {activeTechnique.summary}
            </p>
            <ol className="space-y-2">
              {activeTechnique.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs">
                  <span
                    className="w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-extrabold shrink-0 mt-0.5"
                    style={{
                      backgroundColor: theme.accentPrimary,
                      color: theme.accentText
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </ThemeCard>

        {/* 7. DISTRACTION "BRAIN DUMP" SCRATCHPAD CARD */}
        <ThemeCard themeId={themeId} theme={theme} className="p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4" style={{ color: theme.accentPrimary }} />
              <h2 className="text-base font-extrabold">Brain Dump Scratchpad</h2>
            </div>
            {brainDumpItems.length > 0 && (
              <button
                onClick={handleClearAllBrainDump}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer"
                style={{
                  backgroundColor: theme.subtleBg,
                  borderColor: theme.cardBorder,
                  color: theme.textSecondary
                }}
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <form onSubmit={handleAddBrainDump} className="flex gap-2 mb-3">
            <input
              type="text"
              value={brainDumpInput}
              onChange={(e) => setBrainDumpInput(e.target.value)}
              placeholder="Jot down sudden distractions to check later..."
              className="flex-1 px-3 py-2 rounded-xl border text-xs outline-none"
              style={{
                backgroundColor: theme.subtleBg,
                borderColor: theme.cardBorder,
                color: theme.textPrimary
              }}
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl font-extrabold text-xs border flex items-center gap-1 shrink-0 cursor-pointer"
              style={{
                backgroundColor: theme.accentPrimary,
                borderColor: theme.cardBorder,
                color: theme.accentText
              }}
            >
              <Plus className="w-4 h-4" />
              <span>Park</span>
            </button>
          </form>

          <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {brainDumpItems.length === 0 ? (
              <div
                className="text-center py-4 rounded-xl border border-dashed text-xs"
                style={{ borderColor: theme.cardBorder, color: theme.textMuted }}
              >
                No distractions parked yet. Stay in flow!
              </div>
            ) : (
              brainDumpItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border"
                  style={{
                    backgroundColor: theme.subtleBg,
                    borderColor: theme.cardBorder,
                    opacity: item.done ? 0.6 : 1
                  }}
                >
                  <button
                    onClick={() =>
                      setBrainDumpItems((prev) =>
                        prev.map((it) => (it.id === item.id ? { ...it, done: !it.done } : it))
                      )
                    }
                    className="flex items-center gap-2 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <span
                      className="w-4 h-4 rounded flex items-center justify-center border shrink-0"
                      style={{
                        backgroundColor: item.done ? theme.accentPrimary : 'transparent',
                        borderColor: theme.cardBorder,
                        color: theme.accentText
                      }}
                    >
                      {item.done && <Check className="w-3 h-3" />}
                    </span>
                    <span className={`text-xs truncate ${item.done ? 'line-through' : ''}`}>
                      {item.text}
                    </span>
                  </button>
                  <button
                    onClick={() => handleDeleteBrainDump(item.id)}
                    className="p-0.5 opacity-60 hover:opacity-100 cursor-pointer"
                    style={{ color: theme.textMuted }}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </ThemeCard>
      </div>

      {/* 8. BREAK ACTIVITY PROMPT MODAL */}
      {breakModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md">
            <ThemeCard themeId={themeId} theme={theme} className="p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl border flex items-center justify-center"
                    style={{
                      backgroundColor: theme.accentSoft,
                      borderColor: theme.cardBorder,
                      color: theme.accentSecondary
                    }}
                  >
                    <Coffee className="w-5 h-5" />
                  </div>
                  <div>
                    <span
                      className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-lg border"
                      style={{
                        backgroundColor: theme.badgeBg,
                        borderColor: theme.cardBorder,
                        color: theme.badgeText
                      }}
                    >
                      Session Complete! +1 Streak
                    </span>
                    <h3 className="text-lg font-extrabold mt-1">Take a Healthy Break</h3>
                  </div>
                </div>
                <button
                  onClick={() => setBreakModalOpen(false)}
                  className="p-1.5 rounded-lg cursor-pointer"
                  style={{ color: theme.textMuted }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div
                className="p-4 rounded-xl border mb-5"
                style={{ backgroundColor: theme.subtleBg, borderColor: theme.cardBorder }}
              >
                <div
                  className="flex items-center justify-between text-xs font-extrabold mb-1"
                  style={{ color: theme.accentSecondary }}
                >
                  <span>{currentBreak.category}</span>
                  <span>{currentBreak.duration}</span>
                </div>
                <div className="text-base font-extrabold">{currentBreak.title}</div>
                <p className="text-xs sm:text-sm mt-1.5 leading-relaxed" style={{ color: theme.textSecondary }}>
                  {currentBreak.detail}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  onClick={() => setBreakIndex((i) => (i + 1) % BREAK_ACTIVITIES.length)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold border cursor-pointer"
                  style={{
                    backgroundColor: theme.subtleBg,
                    borderColor: theme.cardBorder,
                    color: theme.textPrimary
                  }}
                >
                  <Shuffle className="w-4 h-4" />
                  <span>Shuffle Idea</span>
                </button>

                <button
                  onClick={() => {
                    setPhase('break');
                    setSecondsLeft(getPhaseDurationSeconds('break'));
                    setIsRunning(true);
                    setBreakModalOpen(false);
                  }}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold border cursor-pointer"
                  style={{
                    backgroundColor: theme.accentSecondary,
                    borderColor: theme.cardBorder,
                    color: theme.accentText
                  }}
                >
                  <Play className="w-4 h-4" />
                  <span>Start Break Timer</span>
                </button>
              </div>
            </ThemeCard>
          </div>
        </div>
      )}
    </div>
  );
}
