'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Truck,
  ChevronLeft,
  ChevronRight,
  Flag,
  Heart,
  Sparkles,
} from 'lucide-react';

const CANVAS_W = 500;
const CANVAS_H = 620;
const ROAD_LEFT = 86;
const ROAD_RIGHT = 414;
const ROAD_W = ROAD_RIGHT - ROAD_LEFT;
const LANE_COUNT = 4;
const LANE_W = ROAD_W / LANE_COUNT;
const TOTAL_DISTANCE = 2200; // metres: Europe → 3rd Bridge → Anatolia
const BEST_KEY = 'pekcon_tir_bridge_best_v1';

type GamePhase = 'ready' | 'loading' | 'transition' | 'driving' | 'won' | 'gameover';

interface TrafficCar {
  id: number;
  lane: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  color: string;
  kind: 'car' | 'van' | 'cone';
}

interface BonusItem {
  id: number;
  lane: number;
  y: number;
  collected: boolean;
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

function playSound(
  ctxRef: React.MutableRefObject<AudioContext | null>,
  muted: boolean,
  freq: number,
  dur: number,
  type: OscillatorType = 'triangle',
  vol = 0.1
) {
  if (muted || typeof window === 'undefined') return;
  try {
    if (!ctxRef.current) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctxRef.current = new AC();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // ignore
  }
}

export default function TirBridgeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [phase, setPhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [distance, setDistance] = useState(0);
  const [lives, setLives] = useState(3);
  const [muted, setMuted] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const gameRef = useRef({
    phase: 'ready' as GamePhase,
    score: 0,
    lives: 3,
    // Stage 1: Crane loading onto TIR trailer
    craneX: 120,
    craneDir: 1,
    craneSpeed: 3.4,
    dropping: false,
    dropY: 135,
    dropVy: 0,
    loadAttempts: 0,
    loadedOffset: 0,
    transitionTimer: 0,
    // Stage 2: Driving across Istanbul 3rd Bridge (Yavuz Sultan Selim)
    lane: 1,
    truckX: ROAD_LEFT + LANE_W * 1.5,
    truckSpeed: 6.2,
    distance: 0,
    roadOffset: 0,
    invuln: 0,
    shake: 0,
    spawnTimer: 0,
    bonusTimer: 0,
    nextId: 1,
    traffic: [] as TrafficCar[],
    bonuses: [] as BonusItem[],
    particles: [] as Particle[],
    wavePhase: 0,
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(BEST_KEY);
      if (saved) setBestScore(parseInt(saved, 10) || 0);
    } catch {
      // ignore
    }
  }, []);

  const saveBest = useCallback((finalScore: number) => {
    setBestScore((prev) => {
      const next = Math.max(prev, finalScore);
      try {
        localStorage.setItem(BEST_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const startGame = useCallback(() => {
    const g = gameRef.current;
    g.phase = 'loading';
    g.score = 0;
    g.lives = 3;
    g.craneX = 90;
    g.craneDir = 1;
    g.craneSpeed = 3.5;
    g.dropping = false;
    g.dropY = 135;
    g.dropVy = 0;
    g.loadAttempts = 0;
    g.loadedOffset = 0;
    g.transitionTimer = 0;
    g.lane = 1;
    g.truckX = ROAD_LEFT + LANE_W * 1.5;
    g.truckSpeed = 6.2;
    g.distance = 0;
    g.roadOffset = 0;
    g.invuln = 0;
    g.shake = 0;
    g.spawnTimer = 25;
    g.bonusTimer = 70;
    g.traffic = [];
    g.bonuses = [];
    g.particles = [];

    setScore(0);
    setLives(3);
    setDistance(0);
    setStatusMsg('Konteyneri TIR dorsesine indir!');
    setPhase('loading');
    playSound(audioCtxRef, mutedRef.current, 420, 0.12, 'triangle', 0.1);
  }, []);

  const moveLane = useCallback((delta: -1 | 1) => {
    const g = gameRef.current;
    if (g.phase !== 'driving') return;
    const next = Math.max(0, Math.min(LANE_COUNT - 1, g.lane + delta));
    if (next !== g.lane) {
      g.lane = next;
      playSound(audioCtxRef, mutedRef.current, 320, 0.05, 'sine', 0.06);
    }
  }, []);

  const triggerDrop = useCallback(() => {
    const g = gameRef.current;
    if (g.phase === 'ready' || g.phase === 'won' || g.phase === 'gameover') {
      startGame();
      return;
    }
    if (g.phase === 'loading' && !g.dropping) {
      g.dropping = true;
      g.dropVy = 2.5;
      playSound(audioCtxRef, mutedRef.current, 240, 0.08, 'sine', 0.08);
    }
  }, [startGame]);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;

      const g = gameRef.current;
      if (g.phase === 'driving') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          moveLane(-1);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          moveLane(1);
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          g.truckSpeed = Math.min(9.5, g.truckSpeed + 0.8);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          e.preventDefault();
          g.truckSpeed = Math.max(4.5, g.truckSpeed - 0.8);
        }
      } else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowDown') {
        e.preventDefault();
        triggerDrop();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moveLane, triggerDrop]);

  // Main 60fps Canvas Loop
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

    const addParticles = (x: number, y: number, color: string, count: number) => {
      const g = gameRef.current;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1.5 + Math.random() * 4;
        g.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 1,
          life: 0,
          maxLife: 22 + Math.random() * 14,
          color,
          size: 2.5 + Math.random() * 3,
        });
      }
    };

    const TRAILER_X = 115;
    const TRAILER_W = 205;
    const TRAILER_Y = 445;
    const CONT_W = 192;
    const CONT_H = 54;

    const update = () => {
      const g = gameRef.current;
      g.wavePhase += 0.04;
      if (g.shake > 0) g.shake *= 0.85;
      if (g.shake < 0.2) g.shake = 0;

      // Update particles
      for (let i = g.particles.length - 1; i >= 0; i--) {
        const p = g.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life += 1;
        if (p.life >= p.maxLife) g.particles.splice(i, 1);
      }

      if (g.phase === 'loading') {
        if (!g.dropping) {
          g.craneX += g.craneDir * g.craneSpeed;
          if (g.craneX <= 22) {
            g.craneX = 22;
            g.craneDir = 1;
          } else if (g.craneX + CONT_W >= CANVAS_W - 22) {
            g.craneX = CANVAS_W - 22 - CONT_W;
            g.craneDir = -1;
          }
        } else {
          g.dropVy += 0.9;
          g.dropY += g.dropVy;
          const targetY = TRAILER_Y - CONT_H;
          if (g.dropY >= targetY) {
            g.dropY = targetY;
            const trailerCenter = TRAILER_X + TRAILER_W / 2;
            const contCenter = g.craneX + CONT_W / 2;
            const err = Math.abs(contCenter - trailerCenter);

            if (err <= 42) {
              // Locked onto twist-locks!
              const perfect = err <= 14;
              const loadBonus = perfect ? 300 : 180;
              g.score += loadBonus;
              g.loadedOffset = perfect ? 0 : (contCenter - trailerCenter) * 0.35;
              g.phase = 'transition';
              g.transitionTimer = 75;
              g.shake = 4;
              addParticles(trailerCenter, TRAILER_Y, '#fbbf24', 24);
              setScore(g.score);
              setStatusMsg(
                perfect
                  ? 'MÜKEMMEL TWIST-LOCK! +300 • 3. Köprüye çıkılıyor...'
                  : 'Konteyner yüklendi! +180 • 3. Köprüye çıkılıyor...'
              );
              setPhase('transition');
              // Truck air horn double-beep!
              playSound(audioCtxRef, mutedRef.current, 220, 0.22, 'sawtooth', 0.1);
              setTimeout(
                () => playSound(audioCtxRef, mutedRef.current, 277, 0.32, 'sawtooth', 0.1),
                180
              );
            } else {
              // Missed trailer — retry
              g.dropping = false;
              g.dropY = 135;
              g.dropVy = 0;
              g.lives -= 1;
              g.shake = 7;
              setLives(g.lives);
              playSound(audioCtxRef, mutedRef.current, 140, 0.25, 'sawtooth', 0.12);
              if (g.lives <= 0) {
                g.phase = 'gameover';
                setPhase('gameover');
                saveBest(g.score);
              } else {
                setStatusMsg('Dorseyi ıskaladın! Tekrar dene.');
              }
            }
          }
        }
      } else if (g.phase === 'transition') {
        g.transitionTimer -= 1;
        if (g.transitionTimer <= 0) {
          g.phase = 'driving';
          setPhase('driving');
          setStatusMsg('Yavuz Sultan Selim Köprüsü — Anadolu Yakasına sür!');
        }
      } else if (g.phase === 'driving') {
        // Smooth horizontal lane interpolation
        const targetX = ROAD_LEFT + LANE_W * (g.lane + 0.5);
        g.truckX += (targetX - g.truckX) * 0.24;

        // Progressive speed increase
        const progress = g.distance / TOTAL_DISTANCE;
        const baseSpeed = 6.2 + progress * 2.6;
        g.truckSpeed += (baseSpeed - g.truckSpeed) * 0.02;

        g.roadOffset = (g.roadOffset + g.truckSpeed * 1.45) % 64;
        g.distance += g.truckSpeed * 0.28;
        g.score += Math.round(g.truckSpeed * 0.25);

        if (g.invuln > 0) g.invuln -= 1;

        setDistance(Math.min(TOTAL_DISTANCE, Math.floor(g.distance)));
        setScore(g.score);

        // Victory! Reached Anatolian Side
        if (g.distance >= TOTAL_DISTANCE) {
          const deliveryBonus = 500 + g.lives * 150;
          g.score += deliveryBonus;
          g.phase = 'won';
          setScore(g.score);
          setDistance(TOTAL_DISTANCE);
          setPhase('won');
          saveBest(g.score);
          playSound(audioCtxRef, mutedRef.current, 523, 0.16, 'triangle', 0.14);
          setTimeout(() => playSound(audioCtxRef, mutedRef.current, 659, 0.16, 'triangle', 0.14), 140);
          setTimeout(() => playSound(audioCtxRef, mutedRef.current, 784, 0.3, 'triangle', 0.15), 280);
          return;
        }

        // Spawn traffic
        g.spawnTimer -= 1;
        if (g.spawnTimer <= 0) {
          const lane = Math.floor(Math.random() * LANE_COUNT);
          const tooClose = g.traffic.some((c) => c.lane === lane && c.y < 140);
          if (!tooClose) {
            const roll = Math.random();
            const kind: TrafficCar['kind'] = roll < 0.65 ? 'car' : roll < 0.9 ? 'van' : 'cone';
            const colors = ['#e2e8f0', '#38bdf8', '#f97316', '#10b981', '#eab308'];
            g.traffic.push({
              id: g.nextId++,
              lane,
              y: -90,
              w: kind === 'cone' ? 30 : kind === 'van' ? 42 : 36,
              h: kind === 'cone' ? 28 : kind === 'van' ? 76 : 60,
              speed: kind === 'cone' ? 0 : 2.2 + Math.random() * 1.8,
              color: kind === 'cone' ? '#f97316' : colors[Math.floor(Math.random() * colors.length)],
              kind,
            });
          }
          g.spawnTimer = Math.max(24, Math.round(48 - progress * 18 + Math.random() * 16));
        }

        // Spawn PEKCON bonus coins
        g.bonusTimer -= 1;
        if (g.bonusTimer <= 0) {
          const lane = Math.floor(Math.random() * LANE_COUNT);
          const blocked = g.traffic.some((c) => c.lane === lane && c.y < 120);
          if (!blocked) {
            g.bonuses.push({ id: g.nextId++, lane, y: -40, collected: false });
          }
          g.bonusTimer = 85 + Math.floor(Math.random() * 45);
        }

        const truckTop = 440;
        const truckH = 128;
        const truckW = 46;

        // Update traffic & check collision
        for (let i = g.traffic.length - 1; i >= 0; i--) {
          const c = g.traffic[i];
          c.y += g.truckSpeed * 1.35 - c.speed;
          const cx = ROAD_LEFT + LANE_W * (c.lane + 0.5);

          if (
            g.invuln === 0 &&
            Math.abs(cx - g.truckX) < (c.w + truckW) * 0.44 &&
            c.y + c.h / 2 > truckTop + 8 &&
            c.y - c.h / 2 < truckTop + truckH - 8
          ) {
            g.traffic.splice(i, 1);
            g.lives -= 1;
            g.invuln = 75;
            g.shake = 10;
            addParticles(g.truckX, truckTop + 20, '#ef4444', 20);
            setLives(g.lives);
            playSound(audioCtxRef, mutedRef.current, 120, 0.3, 'sawtooth', 0.14);
            if (g.lives <= 0) {
              g.phase = 'gameover';
              setPhase('gameover');
              saveBest(g.score);
              return;
            }
            continue;
          }

          if (c.y > CANVAS_H + 100) g.traffic.splice(i, 1);
        }

        // Update bonuses
        for (let i = g.bonuses.length - 1; i >= 0; i--) {
          const b = g.bonuses[i];
          b.y += g.truckSpeed * 1.35;
          const bx = ROAD_LEFT + LANE_W * (b.lane + 0.5);
          if (
            !b.collected &&
            Math.abs(bx - g.truckX) < 34 &&
            b.y > truckTop - 10 &&
            b.y < truckTop + truckH
          ) {
            b.collected = true;
            g.score += 120;
            setScore(g.score);
            addParticles(bx, b.y, '#fbbf24', 12);
            playSound(audioCtxRef, mutedRef.current, 680, 0.12, 'triangle', 0.11);
            g.bonuses.splice(i, 1);
            continue;
          }
          if (b.y > CANVAS_H + 60) g.bonuses.splice(i, 1);
        }
      }
    };

    const drawLoadingStage = () => {
      const g = gameRef.current;

      // Harbor sunset sky
      const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      sky.addColorStop(0, '#0A1628');
      sky.addColorStop(0.55, '#1e3a5f');
      sky.addColorStop(1, '#334155');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Port concrete ground
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 490, CANVAS_W, 130);
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 490, CANVAS_W, 6);

      // Overhead gantry rail
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, 68, CANVAS_W, 10);

      // TIR Truck (Side view — facing right!)
      // Trailer chassis
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(TRAILER_X, TRAILER_Y, TRAILER_W, 16);
      // Twist-lock target guide glow
      if (g.phase === 'loading') {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(TRAILER_X + 6, TRAILER_Y - CONT_H, CONT_W, CONT_H);
        ctx.setLineDash([]);
      }

      // TIR Cab (PEKCON Red & White)
      const cabX = TRAILER_X + TRAILER_W + 6;
      ctx.fillStyle = '#aa1917';
      ctx.beginPath();
      ctx.roundRect(cabX, TRAILER_Y - 52, 86, 68, [8, 14, 4, 4]);
      ctx.fill();
      // Cab windshield
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.roundRect(cabX + 46, TRAILER_Y - 44, 34, 28, 4);
      ctx.fill();
      // Cab stripe
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cabX + 6, TRAILER_Y - 8, 74, 6);
      // Headlight
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cabX + 80, TRAILER_Y + 2, 6, 8);

      // Wheels
      const wheelXs = [TRAILER_X + 28, TRAILER_X + 60, TRAILER_X + 92, cabX + 22, cabX + 68];
      for (const wx of wheelXs) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(wx, TRAILER_Y + 28, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(wx, TRAILER_Y + 28, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crane trolley & container
      const cx = g.phase === 'transition' ? TRAILER_X + 6 + g.loadedOffset : g.craneX;
      const cy = g.phase === 'transition' ? TRAILER_Y - CONT_H : g.dropY;
      const midX = cx + CONT_W / 2;

      if (g.phase === 'loading') {
        ctx.fillStyle = '#334155';
        ctx.fillRect(midX - 24, 72, 48, 14);
        if (!g.dropping) {
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(midX - 10, 86);
          ctx.lineTo(cx + 16, cy);
          ctx.moveTo(midX + 10, 86);
          ctx.lineTo(cx + CONT_W - 16, cy);
          ctx.stroke();
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(cx + 8, cy - 6, CONT_W - 16, 6);
        }
      }

      // PEKCON 40' HC Container
      ctx.fillStyle = '#0069b4';
      ctx.beginPath();
      ctx.roundRect(cx, cy, CONT_W, CONT_H, 4);
      ctx.fill();
      ctx.fillStyle = '#00528c';
      for (let rx = cx + 10; rx < cx + CONT_W - 10; rx += 12) {
        ctx.fillRect(rx, cy + 5, 4, CONT_H - 10);
      }
      ctx.fillStyle = 'rgba(10,22,40,0.6)';
      ctx.beginPath();
      ctx.roundRect(midX - 54, cy + CONT_H / 2 - 10, 108, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText("PEKCON 40' HC", midX, cy + CONT_H / 2 + 0.5);

      // Stage 1 banner text
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = 'bold 13px Inter, system-ui, sans-serif';
      ctx.fillText('AŞAMA 1: AVRUPA LİMANI — TIRA KONTEYNER YÜKLE', CANVAS_W / 2, 540);
    };

    const drawDrivingStage = () => {
      const g = gameRef.current;

      // Bosphorus / Black Sea waters on left and right of the 3rd Bridge
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Animated Bosphorus wave streaks
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)';
      ctx.lineWidth = 2;
      for (let wy = 20; wy < CANVAS_H; wy += 44) {
        const yPos = (wy + g.roadOffset * 1.8) % CANVAS_H;
        ctx.beginPath();
        ctx.moveTo(12, yPos);
        ctx.lineTo(58, yPos + Math.sin(g.wavePhase + wy) * 3);
        ctx.moveTo(CANVAS_W - 58, yPos);
        ctx.lineTo(CANVAS_W - 12, yPos + Math.cos(g.wavePhase + wy) * 3);
        ctx.stroke();
      }

      // 3rd Bridge steel deck shoulders
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(ROAD_LEFT - 14, 0, ROAD_W + 28, CANVAS_H);

      // Asphalt highway (4 lanes)
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(ROAD_LEFT, 0, ROAD_W, CANVAS_H);

      // Red-white bridge side guardrails
      for (let ry = -64; ry < CANVAS_H + 64; ry += 32) {
        const y = ry + (g.roadOffset % 32);
        ctx.fillStyle = Math.floor((ry + 64) / 32) % 2 === 0 ? '#aa1917' : '#ffffff';
        ctx.fillRect(ROAD_LEFT - 8, y, 6, 16);
        ctx.fillRect(ROAD_RIGHT + 2, y, 6, 16);
      }

      // Dashed lane dividers
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([24, 24]);
      ctx.lineDashOffset = -g.roadOffset;
      for (let l = 1; l < LANE_COUNT; l++) {
        const lx = ROAD_LEFT + LANE_W * l;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, CANVAS_H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Iconic Yavuz Sultan Selim (3rd Bridge) A-frame Pylon Shadows & Overhead Cable Anchors
      const pylonCycle = (g.distance * 3.2) % 900;
      const pylonY = pylonCycle - 120;
      if (pylonY > -100 && pylonY < CANVAS_H + 100) {
        // Suspension cables fanning across bridge
        ctx.strokeStyle = 'rgba(241, 245, 249, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ROAD_LEFT - 18, pylonY);
        ctx.lineTo(ROAD_LEFT - 18, pylonY - 120);
        ctx.moveTo(ROAD_RIGHT + 18, pylonY);
        ctx.lineTo(ROAD_RIGHT + 18, pylonY - 120);
        ctx.stroke();

        // White concrete A-frame pylon legs on both edges
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ROAD_LEFT - 26, pylonY - 18, 22, 36);
        ctx.fillRect(ROAD_RIGHT + 4, pylonY - 18, 22, 36);
        // Overhead white bridge arch beam
        ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
        ctx.fillRect(ROAD_LEFT - 26, pylonY - 8, ROAD_W + 52, 16);
        ctx.fillStyle = '#0A1628';
        ctx.font = 'bold 10px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('YAVUZ SULTAN SELİM KÖPRÜSÜ • ANADOLU YÖNÜ ▲', CANVAS_W / 2, pylonY);
      }

      // Bonus coins
      for (const b of g.bonuses) {
        const bx = ROAD_LEFT + LANE_W * (b.lane + 0.5);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(bx, b.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#78350f';
        ctx.font = 'bold 11px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', bx, b.y + 0.5);
      }

      // Traffic cars & cones
      for (const c of g.traffic) {
        const cx = ROAD_LEFT + LANE_W * (c.lane + 0.5);
        if (c.kind === 'cone') {
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(cx, c.y - 13);
          ctx.lineTo(cx + 13, c.y + 12);
          ctx.lineTo(cx - 13, c.y + 12);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(cx - 6, c.y - 1, 12, 4);
        } else {
          ctx.fillStyle = c.color;
          ctx.beginPath();
          ctx.roundRect(cx - c.w / 2, c.y - c.h / 2, c.w, c.h, 7);
          ctx.fill();
          // Windshield & rear glass
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(cx - c.w / 2 + 4, c.y - c.h / 2 + 12, c.w - 8, 12);
          ctx.fillRect(cx - c.w / 2 + 5, c.y + c.h / 2 - 16, c.w - 10, 9);
          // Brake lights
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(cx - c.w / 2 + 3, c.y + c.h / 2 - 3, 7, 3);
          ctx.fillRect(cx + c.w / 2 - 10, c.y + c.h / 2 - 3, 7, 3);
        }
      }

      // Player's PEKCON Semi-Truck (Top-down view)
      if (g.invuln === 0 || Math.floor(g.invuln / 5) % 2 === 0) {
        const tx = g.truckX;
        const ty = 440;

        // Truck Cab (top / front)
        ctx.fillStyle = '#aa1917';
        ctx.beginPath();
        ctx.roundRect(tx - 21, ty, 42, 34, [9, 9, 3, 3]);
        ctx.fill();
        // Windshield
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(tx - 16, ty + 6, 32, 10);
        // Headlight beams
        ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
        ctx.beginPath();
        ctx.moveTo(tx - 16, ty);
        ctx.lineTo(tx - 26, ty - 42);
        ctx.lineTo(tx - 6, ty - 42);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tx + 16, ty);
        ctx.lineTo(tx + 6, ty - 42);
        ctx.lineTo(tx + 26, ty - 42);
        ctx.closePath();
        ctx.fill();

        // Hitch connector
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(tx - 6, ty + 34, 12, 6);

        // Loaded PEKCON 40' HC Container on Trailer!
        ctx.fillStyle = '#0069b4';
        ctx.beginPath();
        ctx.roundRect(tx - 23, ty + 38, 46, 90, 4);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Corrugated roof ribs
        ctx.fillStyle = '#00528c';
        for (let ry = ty + 45; ry < ty + 122; ry += 9) {
          ctx.fillRect(tx - 20, ry, 40, 3);
        }

        // PEKCON vertical roof stencil
        ctx.save();
        ctx.translate(tx, ty + 84);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText("PEKCON 40'HC", 0, 0);
        ctx.restore();
      }

      // Bridge Progress Bar (Avrupa → 3. Köprü → Anadolu)
      const pct = Math.min(1, g.distance / TOTAL_DISTANCE);
      ctx.fillStyle = 'rgba(10, 22, 40, 0.82)';
      ctx.beginPath();
      ctx.roundRect(16, CANVAS_H - 36, CANVAS_W - 32, 24, 12);
      ctx.fill();
      ctx.fillStyle = '#0069b4';
      ctx.beginPath();
      ctx.roundRect(20, CANVAS_H - 32, (CANVAS_W - 40) * pct, 16, 8);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('AVRUPA', 28, CANVAS_H - 24);
      ctx.textAlign = 'center';
      ctx.fillText(`3. KÖPRÜ (${Math.round(pct * 100)}%)`, CANVAS_W / 2, CANVAS_H - 24);
      ctx.textAlign = 'right';
      ctx.fillText('ANADOLU', CANVAS_W - 28, CANVAS_H - 24);
    };

    const draw = () => {
      const g = gameRef.current;
      ctx.save();
      if (g.shake > 0) {
        ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
      }

      if (g.phase === 'ready' || g.phase === 'loading' || g.phase === 'transition') {
        drawLoadingStage();
      } else {
        drawDrivingStage();
      }

      // Particles on top
      for (const p of g.particles) {
        ctx.globalAlpha = 1 - p.life / p.maxLife;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    };

    const loop = () => {
      update();
      draw();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [saveBest]);

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const g = gameRef.current;
    if (g.phase === 'driving') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      moveLane(x < rect.width / 2 ? -1 : 1);
    } else {
      triggerDrop();
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[auto_300px] gap-6 items-start">
      <div className="mx-auto w-full max-w-[500px] space-y-3">
        <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-[#0A1628]">
          {/* Top HUD */}
          <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/15 px-3 py-1.5 text-white">
                <div className="text-[10px] uppercase tracking-wider text-sky-300 font-semibold">
                  Skor
                </div>
                <div className="text-base font-black leading-none tabular-nums">{score}</div>
              </div>
              <div className="rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/15 px-3 py-1.5 text-white flex items-center gap-1">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Heart
                    key={i}
                    size={15}
                    className={i < lives ? 'text-rose-500 fill-rose-500' : 'text-slate-600'}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMuted((m) => !m);
              }}
              className="pointer-events-auto p-2 rounded-xl bg-slate-950/80 hover:bg-slate-900 text-white border border-white/15 transition-colors"
              aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>

          {/* Live stage status toast */}
          {statusMsg && (phase === 'loading' || phase === 'transition') && (
            <div className="absolute top-16 left-4 right-4 z-10 flex justify-center pointer-events-none">
              <span className="rounded-full bg-slate-950/85 border border-amber-400/40 px-3.5 py-1 text-xs font-bold text-amber-200 shadow-lg">
                {statusMsg}
              </span>
            </div>
          )}

          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointer}
            className="block w-full h-auto aspect-[500/620] cursor-pointer touch-none select-none"
          />

          {/* Ready Overlay */}
          {phase === 'ready' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/70 backdrop-blur-[2px] p-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#aa1917] to-[#0069b4] flex items-center justify-center shadow-xl mb-4 ring-2 ring-white/20">
                <Truck size={32} className="text-white" />
              </div>
              <h2 className="text-2xl font-black text-white tracking-tight mb-2">
                PEKCON 3. Köprü Seferi
              </h2>
              <p className="text-sm text-slate-200 max-w-xs mb-6 leading-relaxed">
                Önce 40&apos; HC konteyneri TIR dorsesine kilitle, ardından Yavuz Sultan Selim Köprüsü&apos;nden Anadolu Yakası&apos;na güvenle ulaştır!
              </p>
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 rounded-xl bg-[#aa1917] hover:bg-[#881412] text-white font-bold px-7 py-3.5 shadow-xl transition-all hover:scale-105"
              >
                <Play size={18} fill="currentColor" />
                Sefere Başla
              </button>
            </div>
          )}

          {/* Victory Overlay */}
          {phase === 'won' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm p-6 text-center animate-fade-in">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-bold px-3.5 py-1 mb-3">
                <Flag size={13} /> Anadolu Yakası Teslimatı Tamamlandı!
              </span>
              <h2 className="text-3xl font-black text-white mb-1">{score} Puan</h2>
              <p className="text-sm text-amber-300 font-semibold mb-5">
                3. Köprü Geçildi • Rekor: {bestScore}
              </p>
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0069b4] hover:bg-[#005490] text-white font-bold px-7 py-3.5 shadow-xl transition-all hover:scale-105"
              >
                <RotateCcw size={18} />
                Yeni Sefer Başlat
              </button>
            </div>
          )}

          {/* Game Over Overlay */}
          {phase === 'gameover' && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm p-6 text-center animate-fade-in">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold px-3 py-1 mb-3">
                Sefer Yarıda Kaldı!
              </span>
              <h2 className="text-3xl font-black text-white mb-1">{score} Puan</h2>
              <p className="text-sm text-sky-300 font-semibold mb-5">
                Kat Edilen: {distance}m / {TOTAL_DISTANCE}m • Rekor: {bestScore}
              </p>
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 rounded-xl bg-[#aa1917] hover:bg-[#881412] text-white font-bold px-7 py-3.5 shadow-xl transition-all hover:scale-105"
              >
                <RotateCcw size={18} />
                Tekrar Dene
              </button>
            </div>
          )}
        </div>

        {/* Dedicated Touch / Click Lane Controls for Driving */}
        {phase === 'driving' && (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onPointerDown={() => moveLane(-1)}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-bold py-3.5 shadow-md transition-all select-none"
            >
              <ChevronLeft size={20} /> SOL ŞERİT
            </button>
            <button
              type="button"
              onPointerDown={() => moveLane(1)}
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-bold py-3.5 shadow-md transition-all select-none"
            >
              SAĞ ŞERİT <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      {/* Side Info Panel */}
      <div className="space-y-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Trophy size={18} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                En Yüksek Sefer Skoru
              </p>
              <p className="text-2xl font-black text-slate-900 tabular-nums">{bestScore}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sparkles size={16} className="text-[#aa1917]" />
            2 Aşamalı Oynanış
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="font-bold text-[#0069b4]">1.</span>
              <span>
                <strong>Liman Yükleme:</strong> Tıkla veya <strong>Space</strong> ile 40&apos; HC konteyneri TIR dorsesindeki twist-lock kilitlerine indir.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-[#aa1917]">2.</span>
              <span>
                <strong>3. Köprü Seferi:</strong> <strong>◀ / ▶</strong> (veya A/D, mobilde butonlar) ile şerit değiştir, trafikten kaç, altın <strong>P</strong> bonuslarını topla ve Anadolu Yakası&apos;na ulaş!
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
