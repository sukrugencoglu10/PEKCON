'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeftRight, ArrowUpDown, Box, Layers } from 'lucide-react';
import type { Locale } from '@/lib/i18n';

interface MorphSpec {
  id: '20dc' | '40dc' | '40hc' | '45hc';
  label: string;
  lengthM: number;
  heightM: number;
  internalLengthM: number;
  internalHeightM: number;
  volume: number;
  euroPallets: number;
  payloadKg: number;
  color: string;
  ribColor: string;
  badgeTr: string;
  badgeEn: string;
  noteTr: string;
  noteEn: string;
}

const SPECS: MorphSpec[] = [
  {
    id: '20dc',
    label: "20' DC",
    lengthM: 6.06,
    heightM: 2.59,
    internalLengthM: 5.9,
    internalHeightM: 2.39,
    volume: 33.2,
    euroPallets: 11,
    payloadKg: 28180,
    color: '#0069b4',
    ribColor: '#00528c',
    badgeTr: 'Kompakt & Ağır Yük',
    badgeEn: 'Compact & Heavy Cargo',
    noteTr: 'Standart 6,06 m uzunluk, 2,59 m yükseklik — en yaygın kuru yük konteyneri.',
    noteEn: 'Standard 6.06 m length, 2.59 m height — the most common dry cargo unit.',
  },
  {
    id: '40dc',
    label: "40' DC",
    lengthM: 12.19,
    heightM: 2.59,
    internalLengthM: 12.03,
    internalHeightM: 2.39,
    volume: 67.7,
    euroPallets: 25,
    payloadKg: 26730,
    color: '#aa1917',
    ribColor: '#881412',
    badgeTr: "20' DC'nin 2 Katı Uzunluk",
    badgeEn: "2× Length of 20' DC",
    noteTr: "20' DC ile aynı yükseklikte (2,59 m), iki katı uzunlukta (12,19 m) ve 2× hacim.",
    noteEn: "Same height as 20' DC (2.59 m), double the length (12.19 m) and 2× volume.",
  },
  {
    id: '40hc',
    label: "40' HC",
    lengthM: 12.19,
    heightM: 2.9,
    internalLengthM: 12.03,
    internalHeightM: 2.7,
    volume: 76.3,
    euroPallets: 25,
    payloadKg: 26580,
    color: '#0f766e',
    ribColor: '#115e59',
    badgeTr: '+31 cm Ekstra Yükseklik',
    badgeEn: '+31 cm Extra Height',
    noteTr: "40' DC ile aynı uzunlukta (12,19 m), +31 cm daha yüksek (2,90 m) — +8,6 m³ fazla hacim.",
    noteEn: "Same length as 40' DC (12.19 m), +31 cm taller (2.90 m) — +8.6 m³ extra volume.",
  },
  {
    id: '45hc',
    label: "45' HC",
    lengthM: 13.72,
    heightM: 2.9,
    internalLengthM: 13.56,
    internalHeightM: 2.7,
    volume: 86.0,
    euroPallets: 27,
    payloadKg: 25680,
    color: '#d97706',
    ribColor: '#b45309',
    badgeTr: '+1,53 m Ekstra Uzunluk',
    badgeEn: '+1.53 m Extra Length',
    noteTr: "40' HC ile aynı yükseklikte (2,90 m), +1,53 m daha uzun (13,72 m) — maksimum 86 m³ hacim.",
    noteEn: "Same height as 40' HC (2.90 m), +1.53 m longer (13.72 m) — maximum 86 m³ volume.",
  },
];

// Scale reference: 45' HC (13.72m × 2.90m) = 100% width / 100% height of stage
const MAX_LENGTH = 13.72;
const MAX_HEIGHT = 2.9;
const HUMAN_HEIGHT_M = 1.78;

export default function ContainerSizeMorph({ locale = 'tr' }: { locale?: Locale }) {
  const isTr = locale === 'tr';
  const [activeId, setActiveId] = useState<MorphSpec['id']>('20dc');
  const [prevId, setPrevId] = useState<MorphSpec['id'] | null>(null);

  const active = SPECS.find((s) => s.id === activeId) ?? SPECS[0];
  const prev = prevId ? SPECS.find((s) => s.id === prevId) ?? null : null;

  const handleSelect = (id: MorphSpec['id']) => {
    if (id === activeId) return;
    setPrevId(activeId);
    setActiveId(id);
  };

  const widthPct = (active.lengthM / MAX_LENGTH) * 100;
  const heightPct = (active.heightM / MAX_HEIGHT) * 100;
  const prevWidthPct = prev ? (prev.lengthM / MAX_LENGTH) * 100 : null;
  const prevHeightPct = prev ? (prev.heightM / MAX_HEIGHT) * 100 : null;
  const humanHeightPct = (HUMAN_HEIGHT_M / MAX_HEIGHT) * 100;

  // Delta calculation against previous selection
  const lengthDiff = prev ? +(active.lengthM - prev.lengthM).toFixed(2) : 0;
  const heightDiffCm = prev ? Math.round((active.heightM - prev.heightM) * 100) : 0;
  const volumeDiff = prev ? +(active.volume - prev.volume).toFixed(1) : 0;

  const fmt = (n: number) =>
    n.toLocaleString(isTr ? 'tr-TR' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <section
      aria-label={isTr ? 'İnteraktif konteyner ebat karşılaştırması' : 'Interactive container size comparison'}
      className="rounded-3xl bg-gradient-to-br from-[#0A1628] via-[#0f223d] to-[#0A1628] border border-white/10 shadow-2xl p-5 sm:p-8 text-white overflow-hidden"
    >
      {/* Header + Selector Pills */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-sky-300 bg-sky-400/10 border border-sky-400/20 px-3 py-1 rounded-full mb-2">
            {isTr ? 'Canlı Ölçekli Karşılaştırma' : 'Live True-to-Scale Comparison'}
          </span>
          <h3 className="text-xl sm:text-2xl font-display font-black tracking-tight text-white">
            {isTr ? 'Konteyner Ebat Farkını Canlı Görün' : 'See Container Size Differences Live'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            {isTr
              ? 'Tiplere tıklayın; konteynerin gerçek oranlarda nasıl büyüyüp küçüldüğünü izleyin.'
              : 'Click each type to watch the container smoothly grow and shrink to true scale.'}
          </p>
        </div>

        {/* Interactive Type Buttons */}
        <div className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
          {SPECS.map((spec) => {
            const selected = spec.id === activeId;
            return (
              <button
                key={spec.id}
                type="button"
                aria-pressed={selected}
                onClick={() => handleSelect(spec.id)}
                className={`relative px-3 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  selected
                    ? 'text-white shadow-lg scale-[1.03]'
                    : 'bg-white/5 text-slate-200 border border-white/10 hover:bg-white/10'
                }`}
                style={selected ? { backgroundColor: spec.color } : undefined}
              >
                {spec.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Morphing Blueprint Stage */}
      <div className="relative rounded-2xl bg-slate-950/60 border border-white/10 px-4 sm:px-8 pt-8 pb-10 overflow-hidden">
        {/* Blueprint grid background */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Delta comparison pill (top-right) */}
        <AnimatePresence mode="wait">
          {prev && (lengthDiff !== 0 || heightDiffCm !== 0) && (
            <motion.div
              key={`${prev.id}-${active.id}`}
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="relative z-10 mb-4 flex flex-wrap items-center justify-center sm:justify-end gap-2 text-xs font-bold"
            >
              <span className="text-slate-400 font-medium">
                {prev.label} → {active.label}:
              </span>
              {lengthDiff !== 0 && (
                <span
                  className={`px-2.5 py-1 rounded-full ${
                    lengthDiff > 0
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                  }`}
                >
                  {lengthDiff > 0 ? `+${fmt(lengthDiff)} m` : `${fmt(lengthDiff)} m`}{' '}
                  {isTr ? 'uzunluk' : 'length'}
                </span>
              )}
              {heightDiffCm !== 0 && (
                <span
                  className={`px-2.5 py-1 rounded-full ${
                    heightDiffCm > 0
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                  }`}
                >
                  {heightDiffCm > 0 ? `+${heightDiffCm} cm` : `${heightDiffCm} cm`}{' '}
                  {isTr ? 'yükseklik' : 'height'}
                </span>
              )}
              {volumeDiff !== 0 && (
                <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
                  {volumeDiff > 0 ? `+${volumeDiff}` : volumeDiff} m³
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage Row: Human Reference + Scaling Container Area */}
        <div className="relative z-10 flex items-end gap-3 sm:gap-5 h-[145px] sm:h-[185px] md:h-[210px] border-b-2 border-slate-600/80 pb-0.5">
          {/* 1.78m Human Scale Silhouette */}
          <div
            className="relative flex flex-col items-center justify-end shrink-0 w-7 sm:w-9 select-none"
            style={{ height: `${humanHeightPct}%` }}
            title={isTr ? 'İnsan boyu referansı (1,78 m)' : 'Human height reference (1.78 m)'}
          >
            <svg viewBox="0 0 32 76" className="w-full h-full text-sky-300/80" fill="currentColor" aria-hidden="true">
              <circle cx="16" cy="9" r="6.5" />
              <path d="M9 20c0-2.5 2-4 7-4s7 1.5 7 4l2 22h-4l-1-14v46h-4V49h-2v25h-4V28l-1 14H7l2-22z" />
            </svg>
            <span className="absolute -bottom-6 text-[10px] font-mono text-slate-400 whitespace-nowrap">
              1,78m
            </span>
          </div>

          {/* Container Scale Box (100% = 13.72m × 2.90m) */}
          <div className="relative flex-1 h-full flex items-end">
            {/* Ghost dashed outline of previous container for instant visual delta */}
            {prevWidthPct !== null && prevHeightPct !== null && (
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-0 rounded-md border-2 border-dashed border-white/25 bg-white/[0.03] pointer-events-none transition-all duration-300"
                style={{
                  width: `${prevWidthPct}%`,
                  height: `${prevHeightPct}%`,
                }}
              >
                <span className="absolute top-1.5 right-2 text-[10px] font-mono text-white/40">
                  {prev?.label}
                </span>
              </div>
            )}

            {/* Animated True-to-Scale PEKCON Container */}
            <motion.div
              animate={{
                width: `${widthPct}%`,
                height: `${heightPct}%`,
                backgroundColor: active.color,
              }}
              transition={{ type: 'spring', stiffness: 170, damping: 22 }}
              className="relative rounded-md shadow-2xl overflow-visible flex items-center justify-center border border-white/25"
            >
              {/* Corrugated ribs overlay */}
              <div
                className="absolute inset-x-2 inset-y-2 rounded-sm opacity-35 pointer-events-none"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to right, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 4px, transparent 4px, transparent 14px)',
                }}
              />

              {/* Corner castings */}
              <span className="absolute top-0 left-0 w-2.5 h-2.5 bg-white/40 rounded-tl-md" />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-white/40 rounded-tr-md" />
              <span className="absolute bottom-0 left-0 w-2.5 h-2.5 bg-white/40 rounded-bl-md" />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-white/40 rounded-br-md" />

              {/* Center label */}
              <div className="relative z-10 text-center px-2 py-1 rounded-lg bg-slate-950/55 backdrop-blur-xs border border-white/15">
                <div className="text-xs sm:text-base md:text-lg font-display font-black tracking-tight text-white leading-none">
                  PEKCON {active.label}
                </div>
                <div className="text-[10px] sm:text-xs font-mono text-sky-200 mt-0.5">
                  {active.volume} m³
                </div>
              </div>

              {/* Height ruler on the right edge */}
              <div className="absolute -right-12 sm:-right-14 inset-y-0 flex flex-col items-center justify-between py-0.5 pointer-events-none">
                <span className="w-2.5 h-[1.5px] bg-amber-300" />
                <span className="w-[1.5px] flex-1 bg-amber-300/70" />
                <span className="px-1.5 py-0.5 rounded bg-slate-900/90 border border-amber-400/40 text-[10px] sm:text-xs font-mono font-bold text-amber-300 whitespace-nowrap">
                  {fmt(active.heightM)}m
                </span>
                <span className="w-[1.5px] flex-1 bg-amber-300/70" />
                <span className="w-2.5 h-[1.5px] bg-amber-300" />
              </div>

              {/* Length ruler along the bottom */}
              <div className="absolute -bottom-8 inset-x-0 flex items-center justify-between px-0.5 pointer-events-none">
                <span className="h-2.5 w-[1.5px] bg-sky-300" />
                <span className="h-[1.5px] flex-1 bg-sky-300/70" />
                <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-sky-400/40 text-[10px] sm:text-xs font-mono font-bold text-sky-300 whitespace-nowrap">
                  {fmt(active.lengthM)} m
                </span>
                <span className="h-[1.5px] flex-1 bg-sky-300/70" />
                <span className="h-2.5 w-[1.5px] bg-sky-300" />
              </div>
            </motion.div>
          </div>

          {/* Right spacer for height ruler */}
          <div className="w-10 sm:w-12 shrink-0" aria-hidden="true" />
        </div>
      </div>

      {/* Bottom Live Stats Strip */}
      <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold uppercase">
            <ArrowLeftRight size={13} className="text-sky-400" />
            {isTr ? 'Dış / İç Uzunluk' : 'Ext / Int Length'}
          </div>
          <div className="text-base sm:text-lg font-black text-white mt-1 tabular-nums">
            {fmt(active.lengthM)} m{' '}
            <span className="text-xs font-medium text-slate-400">/ {fmt(active.internalLengthM)} m</span>
          </div>
        </div>

        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold uppercase">
            <ArrowUpDown size={13} className="text-amber-400" />
            {isTr ? 'Dış / İç Yükseklik' : 'Ext / Int Height'}
          </div>
          <div className="text-base sm:text-lg font-black text-white mt-1 tabular-nums">
            {fmt(active.heightM)} m{' '}
            <span className="text-xs font-medium text-slate-400">/ {fmt(active.internalHeightM)} m</span>
          </div>
        </div>

        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold uppercase">
            <Box size={13} className="text-emerald-400" />
            {isTr ? 'İç Hacim' : 'Internal Volume'}
          </div>
          <div className="text-base sm:text-lg font-black text-white mt-1 tabular-nums">
            {active.volume} m³
          </div>
        </div>

        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold uppercase">
            <Layers size={13} className="text-rose-400" />
            {isTr ? 'Euro Palet' : 'Euro Pallets'}
          </div>
          <div className="text-base sm:text-lg font-black text-white mt-1 tabular-nums">
            {active.euroPallets} {isTr ? 'Adet' : 'Units'}
          </div>
        </div>
      </div>

      {/* Explanatory note */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm text-slate-300 bg-white/5 rounded-xl px-4 py-3 border border-white/10">
        <span className="font-semibold text-white">{isTr ? active.badgeTr : active.badgeEn}:</span>
        <span className="flex-1">{isTr ? active.noteTr : active.noteEn}</span>
      </div>
    </section>
  );
}
