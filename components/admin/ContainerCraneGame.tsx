'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Gamepad2,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Flame,
  Layers,
  Anchor,
} from 'lucide-react';

interface ContainerSpec {
  label: string;
  body: string;
  rib: string;
  accent: string;
  text: string;
  height: number;
  bonus: number;
}

const CONTAINER_SPECS: ContainerSpec[] = [
  {
    label: "40' DC",
    body: '#0069b4',
    rib: '#00528c',
    accent: '#38bdf8',
    text: '#ffffff',
    height: 36,
    bonus: 100,
  },
  {
    label: "40' HC",
    body: '#aa1917',
    rib: '#881412',
    accent: '#fca5a5',
    text: '#ffffff',
    height: 41,
    bonus: 120,
  },
  {
    label: "20' DC",
    body: '#0f766e',
    rib: '#115e59',
    accent: '#5eead4',
    text: '#ffffff',
    height: 36,
    bonus: 110,
  },
  {
    label: 'REEFER',
    body: '#f1f5f9',
    rib: '#cbd5e1',
    accent: '#0284c7',
    text: '#0f172a',
    height: 39,
    bonus: 140,
  },
  {
    label: "45' HC",
    body: '#d97706',
    rib: '#b45309',
    accent: '#fde68a',
    text: '#ffffff',
    height: 41,
    bonus: 150,
  },
];

interface StackedBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  spec: ContainerSpec;
  perfect?: boolean;
}

interface FallingPiece {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  spec: ContainerSpec;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const CANVAS_W = 480;
const CANVAS_H = 620;
const DECK_Y = 535;
const INITIAL_WIDTH = 176;
const PERFECT_TOLERANCE = 7;
const BEST_SCORE_KEY = 'pekcon_crane_game_best_v1';

// Lightweight Web Audio synth (no external audio assets needed)
function playTone(
  ctxRef: React.MutableRefObject<AudioContext | null>,
  muted: boolean,
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainVal = 0.12
) {
  if (muted || typeof window === 'undefined') return;
  try {
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // ignore audio errors
  }
}

export default function ContainerCraneGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [floors, setFloors] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [muted, setMuted] = useState(false);

  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  // Mutable game engine state in ref for smooth 60fps rAF loop
  const stateRef = useRef({
    phase: 'ready' as 'ready' | 'playing' | 'gameover',
    stack: [] as StackedBlock[],
    active: {
      x: CANVAS_W / 2 - INITIAL_WIDTH / 2,
      y: 120,
      w: INITIAL_WIDTH,
      h: 36,
      dir: 1,
      speed: 2.3,
      dropping: false,
      vy: 0,
      spec: CONTAINER_SPECS[0],
    },
    falling: [] as FallingPiece[],
    particles: [] as Particle[],
    texts: [] as FloatingText[],
    cameraY: 0,
    targetCameraY: 0,
    score: 0,
    floors: 0,
    combo: 0,
    wavePhase: 0,
    shake: 0,
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_KEY);
      if (saved) setBestScore(parseInt(saved, 10) || 0);
    } catch {
      // ignore
    }
  }, []);

  const pickSpec = (floorNum: number): ContainerSpec => {
    if (floorNum > 0 && floorNum % 5 === 0) return CONTAINER_SPECS[4]; // 45' HC bonus every 5th
    return CONTAINER_SPECS[floorNum % 4];
  };

  const spawnNextActive = useCallback((topBlock: StackedBlock, nextFloor: number) => {
    const spec = pickSpec(nextFloor);
    const speed = Math.min(2.3 + nextFloor * 0.22, 6.8);
    const startLeft = nextFloor % 2 === 0;
    const craneWorldY = topBlock.y - 165;
    stateRef.current.active = {
      x: startLeft ? 24 : CANVAS_W - topBlock.w - 24,
      y: craneWorldY,
      w: topBlock.w,
      h: spec.height,
      dir: startLeft ? 1 : -1,
      speed,
      dropping: false,
      vy: 0,
      spec,
    };
    const desiredScreenTop = 360;
    const neededCamera = Math.max(0, desiredScreenTop - topBlock.y);
    stateRef.current.targetCameraY = neededCamera;
  }, []);

  const startGame = useCallback(() => {
    const baseSpec = CONTAINER_SPECS[0];
    const baseBlock: StackedBlock = {
      x: CANVAS_W / 2 - INITIAL_WIDTH / 2,
      y: DECK_Y - baseSpec.height,
      w: INITIAL_WIDTH,
      h: baseSpec.height,
      spec: baseSpec,
    };

    const s = stateRef.current;
    s.phase = 'playing';
    s.stack = [baseBlock];
    s.falling = [];
    s.particles = [];
    s.texts = [];
    s.cameraY = 0;
    s.targetCameraY = 0;
    s.score = 0;
    s.floors = 0;
    s.combo = 0;
    s.shake = 0;

    spawnNextActive(baseBlock, 1);

    setScore(0);
    setFloors(0);
    setCombo(0);
    setPhase('playing');
    playTone(audioCtxRef, mutedRef.current, 440, 0.12, 'triangle', 0.1);
  }, [spawnNextActive]);

  const dropContainer = useCallback(() => {
    const s = stateRef.current;
    if (s.phase === 'ready' || s.phase === 'gameover') {
      startGame();
      return;
    }
    if (s.phase === 'playing' && !s.active.dropping) {
      s.active.dropping = true;
      s.active.vy = 2;
      playTone(audioCtxRef, mutedRef.current, 260, 0.08, 'sine', 0.08);
    }
  }, [startGame]);

  // Keyboard support (Space / Enter / ArrowDown)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'Enter') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
        e.preventDefault();
        dropContainer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dropContainer]);

  // Main Canvas Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.scale(dpr, dpr);

    let rafId = 0;

    const drawContainer = (
      x: number,
      y: number,
      w: number,
      h: number,
      spec: ContainerSpec,
      perfectGlow = false
    ) => {
      ctx.save();

      // Main body
      ctx.fillStyle = spec.body;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 3);
      ctx.fill();

      // Corrugated steel vertical ribs
      ctx.fillStyle = spec.rib;
      const ribStep = 10;
      for (let rx = x + 6; rx < x + w - 8; rx += ribStep) {
        ctx.fillRect(rx, y + 4, 3, h - 8);
      }

      // Top and bottom rails
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x, y, w, 3);
      ctx.fillRect(x, y + h - 3, w, 3);

      // Corner castings
      ctx.fillStyle = spec.accent;
      ctx.fillRect(x, y, 5, 5);
      ctx.fillRect(x + w - 5, y, 5, 5);
      ctx.fillRect(x, y + h - 5, 5, 5);
      ctx.fillRect(x + w - 5, y + h - 5, 5, 5);

      // Perfect glow border
      if (perfectGlow) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
      }

      // Label stencil if wide enough
      if (w >= 68) {
        ctx.fillStyle = spec.body === '#f1f5f9' ? 'rgba(255,255,255,0.9)' : 'rgba(10,22,40,0.45)';
        const badgeW = Math.min(w - 16, 86);
        const badgeX = x + (w - badgeW) / 2;
        const badgeY = y + h / 2 - 8;
        ctx.beginPath();
        ctx.roundRect(badgeX, badgeY, badgeW, 16, 3);
        ctx.fill();

        ctx.fillStyle = spec.text;
        ctx.font = 'bold 10px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`PEKCON ${spec.label}`, x + w / 2, y + h / 2 + 0.5);
      }

      ctx.restore();
    };

    const spawnParticles = (x: number, y: number, color: string, count: number) => {
      const s = stateRef.current;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 4;
        s.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          life: 1,
          maxLife: 24 + Math.random() * 18,
          color,
          size: 2 + Math.random() * 3.5,
        });
      }
    };

    const update = () => {
      const s = stateRef.current;
      s.wavePhase += 0.035;
      s.cameraY += (s.targetCameraY - s.cameraY) * 0.09;
      if (s.shake > 0) s.shake *= 0.85;
      if (s.shake < 0.2) s.shake = 0;

      if (s.phase === 'playing') {
        const a = s.active;
        const top = s.stack[s.stack.length - 1];

        if (!a.dropping) {
          a.x += a.dir * a.speed;
          if (a.x <= 16) {
            a.x = 16;
            a.dir = 1;
          } else if (a.x + a.w >= CANVAS_W - 16) {
            a.x = CANVAS_W - 16 - a.w;
            a.dir = -1;
          }
        } else {
          a.vy += 0.92;
          a.y += a.vy;

          const landY = top.y - a.h;
          if (a.y >= landY) {
            a.y = landY;
            const delta = a.x - top.x;
            const overlapStart = Math.max(a.x, top.x);
            const overlapEnd = Math.min(a.x + a.w, top.x + top.w);
            const overlapW = overlapEnd - overlapStart;

            if (overlapW <= 12) {
              // Missed completely → Game Over!
              s.falling.push({
                x: a.x,
                y: a.y,
                w: a.w,
                h: a.h,
                vx: delta > 0 ? 2.5 : -2.5,
                vy: -1.5,
                rot: 0,
                vrot: delta > 0 ? 0.08 : -0.08,
                spec: a.spec,
              });
              s.phase = 'gameover';
              s.shake = 9;
              setPhase('gameover');
              playTone(audioCtxRef, mutedRef.current, 140, 0.35, 'sawtooth', 0.14);

              if (s.score > bestScore) {
                setBestScore(s.score);
                try {
                  localStorage.setItem(BEST_SCORE_KEY, String(s.score));
                } catch {
                  // ignore
                }
              }
            } else {
              const isPerfect = Math.abs(delta) <= PERFECT_TOLERANCE;
              let placedX = overlapStart;
              let placedW = overlapW;

              if (isPerfect) {
                // Snap cleanly & slightly reward width recovery on high combo
                placedX = top.x;
                placedW = Math.min(INITIAL_WIDTH, top.w + (s.combo >= 2 ? 6 : 0));
                s.combo += 1;
                const earned = a.spec.bonus + s.combo * 50;
                s.score += earned;
                s.texts.push({
                  x: placedX + placedW / 2,
                  y: landY - 10,
                  text:
                    s.combo >= 2
                      ? `CSC KOMBO x${s.combo}! +${earned}`
                      : `MÜKEMMEL İSTİF! +${earned}`,
                  color: '#fbbf24',
                  life: 48,
                });
                spawnParticles(placedX + placedW / 2, landY + a.h, '#fbbf24', 18);
                playTone(audioCtxRef, mutedRef.current, 520 + Math.min(s.combo * 65, 420), 0.16, 'triangle', 0.14);
              } else {
                // Trim overhang piece and let it tumble
                const cutW = a.w - overlapW;
                const cutX = delta > 0 ? overlapEnd : a.x;
                s.falling.push({
                  x: cutX,
                  y: landY,
                  w: cutW,
                  h: a.h,
                  vx: delta > 0 ? 2.2 : -2.2,
                  vy: -1,
                  rot: 0,
                  vrot: delta > 0 ? 0.07 : -0.07,
                  spec: a.spec,
                });
                s.combo = 0;
                const accuracyRatio = overlapW / top.w;
                const earned = Math.max(30, Math.round(a.spec.bonus * accuracyRatio));
                s.score += earned;
                s.texts.push({
                  x: placedX + placedW / 2,
                  y: landY - 10,
                  text: `+${earned}`,
                  color: '#e2e8f0',
                  life: 36,
                });
                spawnParticles(placedX + placedW / 2, landY + a.h, '#94a3b8', 8);
                playTone(audioCtxRef, mutedRef.current, 320, 0.1, 'triangle', 0.1);
              }

              const placedBlock: StackedBlock = {
                x: placedX,
                y: landY,
                w: placedW,
                h: a.h,
                spec: a.spec,
                perfect: isPerfect,
              };
              s.stack.push(placedBlock);
              s.floors += 1;
              s.shake = isPerfect ? 3 : 2;

              setScore(s.score);
              setFloors(s.floors);
              setCombo(s.combo);

              if (s.score > bestScore) {
                setBestScore(s.score);
                try {
                  localStorage.setItem(BEST_SCORE_KEY, String(s.score));
                } catch {
                  // ignore
                }
              }

              spawnNextActive(placedBlock, s.floors + 1);
            }
          }
        }
      }

      // Update falling debris
      for (let i = s.falling.length - 1; i >= 0; i--) {
        const f = s.falling[i];
        f.vy += 0.55;
        f.x += f.vx;
        f.y += f.vy;
        f.rot += f.vrot;
        if (f.y - s.cameraY > CANVAS_H + 120) s.falling.splice(i, 1);
      }

      // Update particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.life += 1;
        if (p.life >= p.maxLife) s.particles.splice(i, 1);
      }

      // Update floating texts
      for (let i = s.texts.length - 1; i >= 0; i--) {
        const t = s.texts[i];
        t.y -= 1.1;
        t.life -= 1;
        if (t.life <= 0) s.texts.splice(i, 1);
      }
    };

    const draw = () => {
      const s = stateRef.current;
      const altitude = Math.min(s.cameraY / 900, 1);

      // Sky gradient shifts smoothly from harbor dusk to deep night as tower climbs
      const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      sky.addColorStop(0, altitude > 0.5 ? '#050b18' : '#0A1628');
      sky.addColorStop(0.55, altitude > 0.5 ? '#0f2342' : '#13315c');
      sky.addColorStop(1, '#1e4d7b');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle stars at higher altitude
      if (altitude > 0.15) {
        ctx.fillStyle = `rgba(255,255,255,${Math.min(altitude * 0.75, 0.7)})`;
        for (let i = 0; i < 24; i++) {
          const sx = (i * 97) % CANVAS_W;
          const sy = ((i * 53) % 260) + 12;
          ctx.fillRect(sx, sy, 2, 2);
        }
      }

      // Distant port silhouette (parallax)
      const bgOffset = s.cameraY * 0.25;
      ctx.save();
      ctx.translate(0, bgOffset);
      ctx.fillStyle = 'rgba(10, 22, 40, 0.45)';
      // Distant port cranes
      ctx.fillRect(42, 360, 10, 180);
      ctx.fillRect(28, 372, 75, 8);
      ctx.fillRect(390, 330, 12, 210);
      ctx.fillRect(350, 344, 90, 8);
      ctx.restore();

      // World space transform (camera + subtle screen shake)
      ctx.save();
      const shakeX = s.shake > 0 ? (Math.random() - 0.5) * s.shake : 0;
      const shakeY = s.shake > 0 ? (Math.random() - 0.5) * s.shake : 0;
      ctx.translate(shakeX, s.cameraY + shakeY);

      // PEKCON Ship Hull
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(48, DECK_Y);
      ctx.lineTo(CANVAS_W - 48, DECK_Y);
      ctx.lineTo(CANVAS_W - 76, DECK_Y + 56);
      ctx.lineTo(76, DECK_Y + 56);
      ctx.closePath();
      ctx.fill();

      // Red waterline stripe
      ctx.fillStyle = '#aa1917';
      ctx.fillRect(68, DECK_Y + 34, CANVAS_W - 136, 12);

      // Ship hull stencil
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = 'bold 12px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PEKCON EXPRESS • ISTANBUL PORT', CANVAS_W / 2, DECK_Y + 21);

      // Animated sea waves
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(0, DECK_Y + 46);
      for (let x = 0; x <= CANVAS_W; x += 20) {
        const y = DECK_Y + 46 + Math.sin(x * 0.03 + s.wavePhase) * 4;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(CANVAS_W, DECK_Y + 240);
      ctx.lineTo(0, DECK_Y + 240);
      ctx.closePath();
      ctx.fill();

      // Stacked containers
      for (const b of s.stack) {
        drawContainer(b.x, b.y, b.w, b.h, b.spec, b.perfect);
      }

      // Active swinging/dropping container + overhead crane spreader
      if (s.phase === 'playing') {
        const a = s.active;
        const centerX = a.x + a.w / 2;
        const railY = -s.cameraY + 22;

        // Overhead gantry rail
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(0, railY, CANVAS_W, 8);
        ctx.fillStyle = '#b45309';
        for (let rx = 0; rx < CANVAS_W; rx += 24) {
          ctx.fillRect(rx, railY, 10, 8);
        }

        // Trolley
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.roundRect(centerX - 24, railY + 4, 48, 14, 3);
        ctx.fill();

        if (!a.dropping) {
          // Steel cables from trolley to container
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(centerX - 10, railY + 18);
          ctx.lineTo(a.x + 12, a.y);
          ctx.moveTo(centerX + 10, railY + 18);
          ctx.lineTo(a.x + a.w - 12, a.y);
          ctx.stroke();

          // Spreader bar
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(a.x + 6, a.y - 6, a.w - 12, 6);
        }

        drawContainer(a.x, a.y, a.w, a.h, a.spec);
      }

      // Falling trimmed pieces
      for (const f of s.falling) {
        ctx.save();
        ctx.translate(f.x + f.w / 2, f.y + f.h / 2);
        ctx.rotate(f.rot);
        drawContainer(-f.w / 2, -f.h / 2, f.w, f.h, f.spec);
        ctx.restore();
      }

      // Particles
      for (const p of s.particles) {
        ctx.globalAlpha = 1 - p.life / p.maxLife;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Floating score/combo texts
      for (const t of s.texts) {
        ctx.globalAlpha = Math.min(1, t.life / 18);
        ctx.fillStyle = t.color;
        ctx.font = 'bold 14px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t.text, t.x, t.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    const tick = () => {
      update();
      draw();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [bestScore, spawnNextActive]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[auto_300px] gap-6 items-start">
      {/* Canvas Stage */}
      <div className="relative mx-auto w-full max-w-[480px] rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-[#0A1628]">
        {/* Top HUD overlay */}
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/15 px-3 py-1.5 text-white">
              <div className="text-[10px] uppercase tracking-wider text-sky-300 font-semibold">
                Skor
              </div>
              <div className="text-lg font-black leading-none tabular-nums">{score}</div>
            </div>
            <div className="rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/15 px-3 py-1.5 text-white">
              <div className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                Kat
              </div>
              <div className="text-lg font-black leading-none tabular-nums">{floors}</div>
            </div>
            {combo >= 2 && (
              <div className="rounded-xl bg-amber-500/90 px-2.5 py-1.5 text-slate-950 font-black text-xs inline-flex items-center gap-1 shadow-lg animate-bounce">
                <Flame size={14} /> x{combo}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMuted((m) => !m);
            }}
            className="pointer-events-auto p-2 rounded-xl bg-slate-950/75 hover:bg-slate-900 text-white border border-white/15 transition-colors"
            aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>

        <canvas
          ref={canvasRef}
          onPointerDown={dropContainer}
          className="block w-full h-auto aspect-[480/620] cursor-pointer touch-none select-none"
        />

        {/* Ready Overlay */}
        {phase === 'ready' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/65 backdrop-blur-[2px] p-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0069b4] to-[#aa1917] flex items-center justify-center shadow-xl mb-4 ring-2 ring-white/20">
              <Anchor size={30} className="text-white" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight mb-2">
              PEKCON Liman Vinci
            </h2>
            <p className="text-sm text-slate-200 max-w-xs mb-6 leading-relaxed">
              Vinçte sallanan konteynerleri doğru anda bırak, gemiye en yüksek CSC onaylı istifi kur!
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 rounded-xl bg-[#aa1917] hover:bg-[#881412] text-white font-bold px-7 py-3.5 shadow-xl transition-all hover:scale-105"
            >
              <Play size={18} fill="currentColor" />
              Oyuna Başla
            </button>
            <p className="text-xs text-slate-300 mt-4">
              Tıkla / Dokun veya <kbd className="px-1.5 py-0.5 rounded bg-white/15 font-mono">Space</kbd>
            </p>
          </div>
        )}

        {/* Game Over Overlay */}
        {phase === 'gameover' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/75 backdrop-blur-sm p-6 text-center animate-fade-in">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold px-3 py-1 mb-3">
              Konteyner Denize Düştü!
            </span>
            <h2 className="text-3xl font-black text-white mb-1">{score} Puan</h2>
            <p className="text-sm text-sky-300 font-semibold mb-5">
              {floors} Kat İstif • Rekor: {bestScore}
            </p>
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0069b4] hover:bg-[#005490] text-white font-bold px-7 py-3.5 shadow-xl transition-all hover:scale-105"
            >
              <RotateCcw size={18} />
              Tekrar Oyna
            </button>
          </div>
        )}
      </div>

      {/* Info & Controls Card */}
      <div className="space-y-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Trophy size={18} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                En Yüksek Skor
              </p>
              <p className="text-2xl font-black text-slate-900 tabular-nums">{bestScore}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Skorunuz bu tarayıcıda kaydedilir. Oyun olgunlaştığında liderlik tablosu ve indirim kuponu ödülü eklenerek herkese açılabilir.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Gamepad2 size={16} className="text-[#0069b4]" />
            Nasıl Oynanır?
          </h3>
          <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="font-bold text-[#0069b4]">1.</span>
              <span>Konteyneri bırakmak için ekrana tıkla, dokun veya <strong>Space</strong> tuşuna bas.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-[#0069b4]">2.</span>
              <span>Tam ortadan hizalarsan <strong>CSC Kombo</strong> kazanır ve ekstra puan + genişlik bonusu alırsın.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-[#0069b4]">3.</span>
              <span>Her 5. katta yüksek puanlı <strong>45&apos; HC</strong> bonus konteyneri gelir.</span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl bg-slate-900 text-slate-200 p-5 shadow-sm space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
            <Layers size={14} /> Konteyner Puanları
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {CONTAINER_SPECS.map((s) => (
              <div key={s.label} className="flex items-center gap-2 bg-white/5 rounded-lg px-2.5 py-1.5">
                <span
                  className="w-3 h-3 rounded-sm shrink-0 border border-white/20"
                  style={{ backgroundColor: s.body }}
                />
                <span className="font-semibold text-white">{s.label}</span>
                <span className="ml-auto text-slate-400">+{s.bonus}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
